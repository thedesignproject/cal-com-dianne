"use client";

import dayjs from "@calcom/dayjs";
import type { TimeRange } from "@calcom/types/schedule";
import { Button } from "@calcom/ui/components/button";
import { Select, Switch } from "@calcom/ui/components/form";
import { useMemo, useState } from "react";

import type { QuickReply } from "./conversation-script";

interface ChatContainerProps {
  children: React.ReactNode;
  inputArea?: React.ReactNode;
}

interface ChatMessageProps {
  sender: "bot" | "user";
  children: React.ReactNode;
  showLabel?: boolean;
}

interface QuickRepliesProps {
  options: QuickReply[];
  onSelect: (value: string) => void;
  disabled?: boolean;
}

interface ChatInputProps {
  placeholder?: string;
  onSubmit: (value: string) => void;
  disabled?: boolean;
}

interface RichCardAvailabilityProps {
  onContinue: () => void;
}

interface SystemMessageProps {
  children: React.ReactNode;
}

const INCREMENT = 15;
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
type Weekday = (typeof WEEKDAYS)[number];

const DEFAULT_RANGE: TimeRange = {
  start: new Date(new Date().setUTCHours(9, 0, 0, 0)),
  end: new Date(new Date().setUTCHours(17, 0, 0, 0)),
};

interface TimeOption {
  readonly value: number;
  readonly label: string;
}

function generateTimeOptions(): TimeOption[] {
  const options: TimeOption[] = [];
  const end = dayjs().utc().endOf("day");
  let t = dayjs().utc().startOf("day");
  while (t.isBefore(end)) {
    options.push({
      value: t.toDate().valueOf(),
      label: t.format("h:mma"),
    });
    t = t.add(INCREMENT, "minutes");
  }
  options.push({ value: end.toDate().valueOf(), label: end.format("h:mma") });
  return options;
}

export function ChatContainer({ children, inputArea }: ChatContainerProps): React.JSX.Element {
  return (
    <div className="flex min-h-screen flex-col bg-default">
      {/* Messages area */}
      <div className="flex flex-1 flex-col overflow-y-auto px-4 py-6">
        <div className="mx-auto mt-auto w-full max-w-2xl space-y-6">{children}</div>
      </div>

      {/* Input area */}
      {inputArea && (
        <div className="bg-default px-4 pb-6 pt-2">
          <div className="mx-auto max-w-2xl">{inputArea}</div>
        </div>
      )}
    </div>
  );
}

export function ChatMessage({ sender, children, showLabel = false }: ChatMessageProps): React.JSX.Element {
  if (sender === "bot") {
    return (
      <div className="space-y-1">
        {showLabel && (
          <div className="flex items-center gap-2">
            <div className="bg-brand-default flex h-5 w-5 items-center justify-center rounded-full">
              <span className="text-inverted text-[10px] font-bold">C</span>
            </div>
            <span className="text-emphasis text-sm font-medium">Cal</span>
          </div>
        )}
        <div className="text-default text-sm leading-relaxed">{children}</div>
      </div>
    );
  }

  return (
    <div className="flex justify-end">
      <div className="border-subtle bg-subtle max-w-[80%] rounded-xl border px-4 py-3 text-sm leading-relaxed">
        {children}
      </div>
    </div>
  );
}

export function QuickReplies({ options, onSelect, disabled }: QuickRepliesProps): React.JSX.Element {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <Button
          key={option.value}
          onClick={(): void => onSelect(option.value)}
          disabled={disabled}
          color="secondary">
          {option.label}
        </Button>
      ))}
    </div>
  );
}

export function ChatInput({
  placeholder = "Type a message...",
  onSubmit,
  disabled,
}: ChatInputProps): React.JSX.Element {
  const [value, setValue] = useState("");

  const handleSubmit = (): void => {
    if (value.trim()) {
      onSubmit(value.trim());
      setValue("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent): void => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="border-subtle relative flex items-center rounded-xl border">
      <input
        type="text"
        value={value}
        onChange={(e: React.ChangeEvent<HTMLInputElement>): void => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        className="text-default placeholder:text-muted flex-1 bg-transparent px-4 py-3 text-sm focus:outline-none disabled:cursor-not-allowed"
      />
      <button
        onClick={handleSubmit}
        disabled={disabled || !value.trim()}
        className="text-subtle hover:text-emphasis mr-3 transition-colors disabled:cursor-not-allowed disabled:opacity-30">
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14m-7-7 7 7-7 7" />
        </svg>
      </button>
    </div>
  );
}

export function TypingIndicator(): React.JSX.Element {
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2">
        <div className="bg-brand-default flex h-5 w-5 items-center justify-center rounded-full">
          <span className="text-inverted text-[10px] font-bold">C</span>
        </div>
        <span className="text-emphasis text-sm font-medium">Cal</span>
      </div>
      <div className="flex gap-1 pl-7">
        <span className="bg-muted inline-block h-1.5 w-1.5 animate-bounce rounded-full [animation-delay:0ms]" />
        <span className="bg-muted inline-block h-1.5 w-1.5 animate-bounce rounded-full [animation-delay:150ms]" />
        <span className="bg-muted inline-block h-1.5 w-1.5 animate-bounce rounded-full [animation-delay:300ms]" />
      </div>
    </div>
  );
}

export function RichCardAvailability({ onContinue }: RichCardAvailabilityProps): React.JSX.Element {
  const timeOptions = useMemo(() => generateTimeOptions(), []);

  const [schedule, setSchedule] = useState<Record<Weekday, TimeRange[]>>({
    Sunday: [],
    Monday: [{ ...DEFAULT_RANGE }],
    Tuesday: [{ ...DEFAULT_RANGE }],
    Wednesday: [{ ...DEFAULT_RANGE }],
    Thursday: [{ ...DEFAULT_RANGE }],
    Friday: [{ ...DEFAULT_RANGE }],
    Saturday: [],
  });

  const toggleDay = (day: Weekday): void => {
    setSchedule((prev) => {
      if (prev[day].length > 0) {
        return { ...prev, [day]: [] };
      }
      return { ...prev, [day]: [{ ...DEFAULT_RANGE }] };
    });
  };

  const updateTime = (day: Weekday, rangeIndex: number, field: "start" | "end", value: number): void => {
    setSchedule((prev) => {
      const updated = [...prev[day]];
      updated[rangeIndex] = { ...updated[rangeIndex], [field]: new Date(value) };
      return { ...prev, [day]: updated };
    });
  };

  const addRange = (day: Weekday): void => {
    setSchedule((prev) => {
      const ranges = prev[day];
      const lastEnd = ranges[ranges.length - 1]?.end ?? DEFAULT_RANGE.start;
      const newStart = dayjs(lastEnd).utc();
      const newEnd = newStart.add(1, "hour");
      if (newEnd.isAfter(dayjs().utc().endOf("day"))) return prev;
      return { ...prev, [day]: [...ranges, { start: newStart.toDate(), end: newEnd.toDate() }] };
    });
  };

  const removeRange = (day: Weekday, rangeIndex: number): void => {
    setSchedule((prev) => ({
      ...prev,
      [day]: prev[day].filter((_, i) => i !== rangeIndex),
    }));
  };

  return (
    <div className="border-subtle rounded-xl border">
      <div className="text-emphasis px-5 pt-5 pb-3 text-sm font-medium">Set your availability</div>
      <div className="space-y-4 px-5 pb-4">
        {WEEKDAYS.map((day) => {
          const ranges = schedule[day];
          const isEnabled = ranges.length > 0;

          return (
            <div key={day} className="flex items-start gap-4">
              <div className="flex h-9 w-36 flex-shrink-0 items-center gap-3">
                <Switch checked={isEnabled} onCheckedChange={(): void => toggleDay(day)} />
                <span className="text-emphasis text-sm font-medium">{day}</span>
              </div>

              {isEnabled && (
                <div className="flex items-start gap-1">
                  <div className="flex flex-col gap-2">
                    {ranges.map((range, rangeIndex) => (
                      <div key={`${day}-${range.start.valueOf()}`} className="flex items-center gap-2">
                        <Select<TimeOption>
                          className="w-[100px]"
                          options={timeOptions}
                          value={timeOptions.find((opt) => opt.value === range.start.valueOf())}
                          onChange={(option): void => {
                            if (option) {
                              updateTime(day, rangeIndex, "start", option.value);
                            }
                          }}
                          components={{
                            DropdownIndicator: () => null,
                            IndicatorSeparator: () => null,
                          }}
                          menuPlacement="bottom"
                        />
                        <span className="text-default"> - </span>
                        <Select<TimeOption>
                          className="w-[100px]"
                          options={timeOptions.filter((opt) => opt.value > range.start.valueOf())}
                          value={timeOptions.find((opt) => opt.value === range.end.valueOf())}
                          onChange={(option): void => {
                            if (option) {
                              updateTime(day, rangeIndex, "end", option.value);
                            }
                          }}
                          components={{
                            DropdownIndicator: () => null,
                            IndicatorSeparator: () => null,
                          }}
                          menuPlacement="bottom"
                        />
                        {ranges.length > 1 && (
                          <Button
                            type="button"
                            variant="icon"
                            color="destructive"
                            StartIcon="trash"
                            onClick={(): void => removeRange(day, rangeIndex)}
                            className="text-default border-none"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="flex h-9 items-center">
                    <Button
                      type="button"
                      variant="icon"
                      color="minimal"
                      StartIcon="plus"
                      className="text-default"
                      onClick={(): void => addRange(day)}
                    />
                    <Button
                      type="button"
                      variant="icon"
                      color="minimal"
                      StartIcon="copy"
                      className="text-default"
                      onClick={(): void => {
                        /* TODO: copy times to other days */
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="flex px-5 pt-2 pb-5">
        <Button onClick={onContinue} color="primary">
          Continue
        </Button>
      </div>
    </div>
  );
}

export function RichCardEventReady(): React.JSX.Element {
  return (
    <div className="border-subtle rounded-xl border p-4">
      <div className="mb-3 flex items-center gap-3">
        <div className="bg-brand-default text-inverted flex h-10 w-10 items-center justify-center rounded-[10px]">
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
        </div>
        <div>
          <div className="text-emphasis font-medium">30 Minute Meeting</div>
          <div className="text-subtle text-sm">30 min</div>
        </div>
        <div className="ml-auto">
          <span className="bg-success text-success rounded-md px-2 py-1 text-xs font-medium">Ready</span>
        </div>
      </div>

      <div className="border-subtle flex items-center gap-2 rounded-lg border p-2">
        <svg className="text-muted h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
          />
        </svg>
        <span className="text-subtle flex-1 truncate text-sm">cal.com/your-username/30min</span>
        <button className="text-brand hover:text-brand-emphasis text-sm font-medium">Copy</button>
      </div>

      <div className="mt-4 flex gap-2">
        <a href="/event-types" className="block flex-1">
          <Button color="primary" className="w-full">
            Go to Dashboard
          </Button>
        </a>
      </div>
      <a
        href="/wireframe/onboarding-chat"
        className="text-subtle hover:text-default mt-2 block w-full text-center text-sm">
        Restart chat flow
      </a>
    </div>
  );
}

export function SystemMessage({ children }: SystemMessageProps): React.JSX.Element {
  return (
    <div className="flex justify-center">
      <div className="text-muted px-3 py-1 text-xs">{children}</div>
    </div>
  );
}
