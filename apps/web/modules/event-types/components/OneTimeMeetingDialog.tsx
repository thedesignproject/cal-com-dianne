"use client";

import type { Dayjs } from "@calcom/dayjs";
import dayjs from "@calcom/dayjs";
import { BookerStoreProvider } from "@calcom/features/bookings/Booker/BookerStoreProvider";
import DatePicker from "@calcom/features/calendars/DatePicker";
import { DayRanges } from "@calcom/features/schedules/components/Schedule";
import { yyyymmdd } from "@calcom/lib/dayjs";
import { useCopy } from "@calcom/lib/hooks/useCopy";
import { useLocale } from "@calcom/lib/hooks/useLocale";
import { trpc } from "@calcom/trpc/react";
import { Button } from "@calcom/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTrigger,
} from "@calcom/ui/components/dialog";
import { Select, TextField } from "@calcom/ui/components/form";
import { showToast } from "@calcom/ui/components/toast";
import { useState } from "react";
import { Controller, FormProvider, useForm } from "react-hook-form";

type TimeRange = {
  start: Date;
  end: Date;
};

type FormValues = {
  title: string;
  duration: { value: number; label: string };
  range: TimeRange[];
};

const durationOptions = [
  { value: 15, label: "15 min" },
  { value: 30, label: "30 min" },
  { value: 45, label: "45 min" },
  { value: 60, label: "60 min" },
  { value: 90, label: "90 min" },
  { value: 120, label: "2 hours" },
];

const defaultTimeRange: TimeRange[] = [
  {
    start: dayjs.utc().startOf("day").add(9, "hour").toDate(),
    end: dayjs.utc().startOf("day").add(17, "hour").toDate(),
  },
];

export function OneTimeMeetingDialog() {
  const { t, i18n, isLocaleReady } = useLocale();
  const [open, setOpen] = useState(false);
  const [browsingDate, setBrowsingDate] = useState<Dayjs>();
  const [selectedDates, setSelectedDates] = useState<Dayjs[]>([]);
  const { copyToClipboard } = useCopy();

  const form = useForm<FormValues>({
    defaultValues: {
      title: "",
      duration: durationOptions[1], // 30 min default
      range: defaultTimeRange,
    },
  });

  const createOneTimeMeeting = trpc.viewer.eventTypes.createOneTimeMeeting.useMutation({
    onSuccess: (data) => {
      copyToClipboard(data.bookingLink);
      showToast(t("one_time_meeting_created"), "success");
      setOpen(false);
      resetForm();
    },
    onError: (error) => {
      showToast(error.message || "Failed to create one-time meeting", "error");
    },
  });

  const resetForm = () => {
    form.reset();
    setSelectedDates([]);
    setBrowsingDate(undefined);
  };

  const onDateChange = (newDate: Dayjs) => {
    // Toggle date selection
    if (selectedDates.some((date) => yyyymmdd(date) === yyyymmdd(newDate))) {
      setSelectedDates(selectedDates.filter((date) => yyyymmdd(date) !== yyyymmdd(newDate)));
    } else {
      setSelectedDates((prev) => [...prev, newDate]);
    }
  };

  const handleSubmit = (values: FormValues) => {
    if (selectedDates.length === 0) {
      showToast(t("one_time_meeting_no_times_selected"), "warning");
      return;
    }

    // Convert selected dates and time ranges to slots
    const selectedSlots = selectedDates.flatMap((date) =>
      values.range.map((range) => ({
        date: yyyymmdd(date),
        startTime: dayjs(range.start).format("HH:mm"),
        endTime: dayjs(range.end).format("HH:mm"),
      }))
    );

    createOneTimeMeeting.mutate({
      title: values.title || undefined,
      duration: values.duration.value,
      selectedSlots,
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        setOpen(isOpen);
        if (!isOpen) {
          resetForm();
        }
      }}>
      <DialogTrigger asChild>
        <Button color="secondary" data-testid="one-time-meeting-button">
          {t("one_time_meeting")}
        </Button>
      </DialogTrigger>

      <DialogContent enableOverflow size="md" className="p-0">
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="sm:flex">
            <div className="sm:border-subtle w-full sm:border-r sm:p-4 sm:pr-6 md:p-8">
              <DialogHeader
                title={t("one_time_meeting_title")}
                subtitle={t("one_time_meeting_description")}
              />
              <div className="mt-4">
                <BookerStoreProvider>
                  <DatePicker
                    weekStart={0}
                    selected={selectedDates}
                    onChange={(day) => {
                      if (day) onDateChange(day);
                    }}
                    onMonthChange={(newMonth) => {
                      setBrowsingDate(newMonth);
                    }}
                    browsingDate={browsingDate}
                    locale={isLocaleReady ? i18n.language : "en"}
                    includedDates={undefined}
                    excludedDates={[]}
                  />
                </BookerStoreProvider>
              </div>
            </div>

            <div className="relative mt-8 flex w-full flex-col p-4 sm:mt-0 md:p-8">
              {selectedDates.length > 0 ? (
                <>
                  <div className="mb-4 space-y-4">
                    <div>
                      <label className="text-emphasis mb-2 block text-sm font-medium">
                        {t("one_time_meeting_meeting_title")}
                      </label>
                      <TextField
                        {...form.register("title")}
                        placeholder={t("one_time_meeting_meeting_title_placeholder")}
                      />
                    </div>

                    <div>
                      <label className="text-emphasis mb-2 block text-sm font-medium">
                        {t("one_time_meeting_duration")}
                      </label>
                      <Controller
                        name="duration"
                        control={form.control}
                        render={({ field }) => (
                          <Select
                            options={durationOptions}
                            value={field.value}
                            onChange={(option) => {
                              if (option) field.onChange(option);
                            }}
                          />
                        )}
                      />
                    </div>

                    <div>
                      <label className="text-emphasis mb-2 block text-sm font-medium">
                        {t("one_time_meeting_select_times")}
                      </label>
                      <DayRanges name="range" control={form.control} userTimeFormat={null} />
                    </div>

                    <p className="text-subtle text-sm">
                      {selectedDates.length} {selectedDates.length === 1 ? "date" : "dates"} selected
                    </p>
                  </div>

                  <DialogFooter className="mt-auto">
                    <Button
                      type="button"
                      color="secondary"
                      onClick={() => {
                        setOpen(false);
                        resetForm();
                      }}>
                      {t("cancel")}
                    </Button>
                    <Button
                      type="submit"
                      loading={createOneTimeMeeting.isPending}
                      disabled={selectedDates.length === 0}>
                      {t("one_time_meeting_create")}
                    </Button>
                  </DialogFooter>
                </>
              ) : (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <p className="text-subtle text-sm">{t("one_time_meeting_select_date")}</p>
                </div>
              )}
            </div>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}
