import { z } from "zod";

type TTimeSlot = {
  date: string; // ISO date string (YYYY-MM-DD)
  startTime: string; // HH:mm format
  endTime: string; // HH:mm format
};

type TCreateOneTimeMeetingInputSchema = {
  title?: string;
  duration: number; // in minutes
  selectedSlots: TTimeSlot[];
};

const timeSlotSchema: z.ZodObject<{
  date: z.ZodString;
  startTime: z.ZodString;
  endTime: z.ZodString;
}> = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Start time must be in HH:mm format"),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, "End time must be in HH:mm format"),
});

const ZCreateOneTimeMeetingInputSchema: z.ZodType<TCreateOneTimeMeetingInputSchema> = z.object({
  title: z.string().trim().min(1).optional(),
  duration: z.number().int().min(5).max(480), // 5 min to 8 hours
  selectedSlots: z.array(timeSlotSchema).min(1, "At least one time slot is required"),
});

export type { TTimeSlot, TCreateOneTimeMeetingInputSchema };
export { ZCreateOneTimeMeetingInputSchema };
