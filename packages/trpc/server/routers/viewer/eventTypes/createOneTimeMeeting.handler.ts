import { getDefaultLocations } from "@calcom/app-store/_utils/getDefaultLocations";

import { getBookerBaseUrlSync } from "@calcom/features/ee/organizations/lib/getBookerBaseUrlSync";
import type { PrismaClient } from "@calcom/prisma";
import { PeriodType } from "@calcom/prisma/enums";
import { TRPCError } from "@trpc/server";
import { v4 as uuidv4 } from "uuid";

import type { TrpcSessionUser } from "../../../types";
import type { TCreateOneTimeMeetingInputSchema } from "./createOneTimeMeeting.schema";

type SessionUser = NonNullable<TrpcSessionUser>;
type User = {
  id: SessionUser["id"];
  username: SessionUser["username"];
  organizationId: SessionUser["organizationId"];
  profile: {
    id: SessionUser["id"] | null;
  };
  metadata: SessionUser["metadata"];
  email: SessionUser["email"];
  org?: {
    slug: string | null;
  };
};

type CreateOneTimeMeetingOptions = {
  ctx: {
    user: User;
    prisma: PrismaClient;
  };
  input: TCreateOneTimeMeetingInputSchema;
};

export const createOneTimeMeetingHandler = async ({ ctx, input }: CreateOneTimeMeetingOptions) => {
  const { title, duration, selectedSlots } = input;
  const userId = ctx.user.id;

  // Generate a unique slug for this one-time meeting
  const uniqueId = uuidv4().slice(0, 8);
  const slug = `one-time-${uniqueId}`;
  const meetingTitle = title || "One-Time Meeting";

  // Calculate period dates from selected slots
  const dates = selectedSlots.map((slot) => new Date(slot.date));
  const minDate = new Date(Math.min(...dates.map((d) => d.getTime())));
  const maxDate = new Date(Math.max(...dates.map((d) => d.getTime())));

  // Set period end to end of the max date
  maxDate.setHours(23, 59, 59, 999);

  // Get default locations for the user
  const locations = await getDefaultLocations(ctx.user);

  try {
    // Create the hidden event type
    const eventType = await ctx.prisma.eventType.create({
      data: {
        title: meetingTitle,
        slug,
        length: duration,
        hidden: true,
        periodType: PeriodType.RANGE,
        periodStartDate: minDate,
        periodEndDate: maxDate,
        locations,
        owner: {
          connect: { id: userId },
        },
        users: {
          connect: { id: userId },
        },
        metadata: {
          isOneTimeMeeting: true,
        },
      },
      select: {
        id: true,
        slug: true,
      },
    });

    // Create availability entries for each selected time slot
    const availabilityData = selectedSlots.map((slot) => {
      // Parse the time strings (HH:mm) into Date objects for startTime and endTime
      const [startHour, startMin] = slot.startTime.split(":").map(Number);
      const [endHour, endMin] = slot.endTime.split(":").map(Number);

      // Create time-only dates (Prisma @db.Time expects a Date but only uses the time portion)
      const startTime = new Date(1970, 0, 1, startHour, startMin, 0);
      const endTime = new Date(1970, 0, 1, endHour, endMin, 0);

      return {
        eventTypeId: eventType.id,
        date: new Date(slot.date),
        startTime,
        endTime,
        days: [], // Empty days array since this is a date-specific override
      };
    });

    await ctx.prisma.availability.createMany({
      data: availabilityData,
    });

    // Build the shareable link
    const username = ctx.user.username;
    if (!username) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "User does not have a username set",
      });
    }

    const bookerUrl = getBookerBaseUrlSync(ctx.user.org?.slug ?? null);
    const bookingLink = `${bookerUrl}/${username}/${slug}`;

    return {
      eventTypeId: eventType.id,
      slug: eventType.slug,
      bookingLink,
    };
  } catch (error) {
    console.error("Failed to create one-time meeting:", error);
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Failed to create one-time meeting",
    });
  }
};
