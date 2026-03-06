"use client";

import { useState } from "react";

import {
  WireframeButton,
  WireframeCard,
  WireframeInput,
  WireframeOptionCard,
  WireframePlaceholder,
} from "./wireframe-components";

interface StepProps {
  step: number;
  totalSteps: number;
  onNext: () => void;
  onSkip?: () => void;
}

function getToggleColor(enabled: boolean): string {
  if (enabled) {
    return "bg-orange-500";
  }
  return "bg-gray-300";
}

function getToggleTransform(enabled: boolean): string {
  if (enabled) {
    return "translate-x-4";
  }
  return "translate-x-0.5";
}

function WireframeScheduleDay({
  day,
  enabled,
  onToggle,
  startTime = "9:00am",
  endTime = "5:00pm",
}: {
  day: string;
  enabled: boolean;
  onToggle: () => void;
  startTime?: string;
  endTime?: string;
}): React.JSX.Element {
  let timeContent: React.JSX.Element;
  if (enabled) {
    timeContent = (
      <div className="flex items-center gap-2">
        <div className="flex h-9 w-24 items-center justify-between rounded-md border border-gray-300 bg-white px-2">
          <span className="text-sm text-gray-700">{startTime}</span>
          <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
        <span className="text-gray-400">-</span>
        <div className="flex h-9 w-24 items-center justify-between rounded-md border border-gray-300 bg-white px-2">
          <span className="text-sm text-gray-700">{endTime}</span>
          <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
        {/* Add time slot button */}
        <button className="flex h-9 w-9 items-center justify-center rounded-md text-gray-400 hover:bg-gray-100">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
        {/* Copy button */}
        <button className="flex h-9 w-9 items-center justify-center rounded-md text-gray-400 hover:bg-gray-100">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
            />
          </svg>
        </button>
      </div>
    );
  } else {
    timeContent = <span className="text-sm text-gray-400">Unavailable</span>;
  }

  return (
    <div className="flex items-center gap-4">
      {/* Toggle + Day label */}
      <div className="flex w-28 items-center gap-2">
        <button
          onClick={onToggle}
          className={`h-5 w-9 rounded-full transition-colors ${getToggleColor(enabled)}`}>
          <div
            className={`h-4 w-4 transform rounded-full bg-white shadow transition-transform ${getToggleTransform(enabled)}`}
          />
        </button>
        <span className="text-sm text-gray-900">{day}</span>
      </div>

      {/* Time range pickers */}
      {timeContent}
    </div>
  );
}

export function WireframeSignUp({ step, totalSteps, onNext }: StepProps): React.JSX.Element {
  return (
    <WireframeCard title="Create your account" step={step} totalSteps={totalSteps}>
      <WireframeInput placeholder="Enter your email" />
      <WireframePlaceholder height="h-10" label="Continue with Google" />
      <WireframePlaceholder height="h-10" label="Continue with SSO" />
      <div className="pt-4">
        <WireframeButton onClick={onNext}>Continue</WireframeButton>
      </div>
    </WireframeCard>
  );
}

export function WireframeRole({ step, totalSteps, onNext }: StepProps): React.JSX.Element {
  const [selected, setSelected] = useState<string | null>(null);

  const selectIndividual = (): void => {
    setSelected("individual");
  };

  const selectTeam = (): void => {
    setSelected("team");
  };

  const selectOrg = (): void => {
    setSelected("org");
  };

  return (
    <WireframeCard title="What best describes you?" step={step} totalSteps={totalSteps}>
      <div className="space-y-3">
        <WireframeOptionCard
          title="Individual"
          description="I'm scheduling for myself"
          selected={selected === "individual"}
          onClick={selectIndividual}
        />
        <WireframeOptionCard
          title="Team Lead"
          description="I manage a team's scheduling"
          selected={selected === "team"}
          onClick={selectTeam}
        />
        <WireframeOptionCard
          title="Organization Admin"
          description="I manage scheduling for my company"
          selected={selected === "org"}
          onClick={selectOrg}
        />
      </div>
      <div className="pt-4">
        <WireframeButton onClick={onNext}>Continue</WireframeButton>
      </div>
    </WireframeCard>
  );
}

export function WireframeCalendar({ step, totalSteps, onNext }: StepProps): React.JSX.Element {
  return (
    <WireframeCard title="Connect your calendar" step={step} totalSteps={totalSteps}>
      <p className="mb-4 text-sm text-gray-500">
        Connect your calendar to automatically check availability and add new events.
      </p>
      <div className="space-y-3">
        <WireframePlaceholder height="h-12" label="Google Calendar" />
        <WireframePlaceholder height="h-12" label="Microsoft Outlook" />
        <WireframePlaceholder height="h-12" label="Apple Calendar" />
      </div>
      <div className="pt-4">
        <WireframeButton onClick={onNext}>Continue</WireframeButton>
      </div>
      <button onClick={onNext} className="mt-2 w-full text-center text-sm text-gray-500 hover:text-gray-700">
        Skip for now
      </button>
    </WireframeCard>
  );
}

export function WireframeAvailability({ step, totalSteps, onNext }: StepProps): React.JSX.Element {
  const [schedule, setSchedule] = useState({
    Monday: true,
    Tuesday: true,
    Wednesday: true,
    Thursday: true,
    Friday: true,
    Saturday: false,
    Sunday: false,
  });

  const toggleDay = (day: keyof typeof schedule): void => {
    setSchedule((prev) => ({ ...prev, [day]: !prev[day] }));
  };

  return (
    <WireframeCard title="Set your availability" step={step} totalSteps={totalSteps}>
      <p className="mb-4 text-sm text-gray-500">When are you typically available for meetings?</p>

      {/* Schedule component wireframe */}
      <div className="-mx-2 space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
        {(Object.keys(schedule) as Array<keyof typeof schedule>).map((day) => (
          <WireframeScheduleDay
            key={day}
            day={day}
            enabled={schedule[day]}
            onToggle={(): void => toggleDay(day)}
          />
        ))}
      </div>

      {/* Timezone indicator */}
      <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <span>America/Los_Angeles (GMT-8)</span>
      </div>

      <div className="pt-4">
        <WireframeButton onClick={onNext}>Continue</WireframeButton>
      </div>
    </WireframeCard>
  );
}

export function WireframeEventType({ step, totalSteps, onNext }: StepProps): React.JSX.Element {
  const [selected, setSelected] = useState<string | null>(null);

  const select15 = (): void => {
    setSelected("15");
  };

  const select30 = (): void => {
    setSelected("30");
  };

  const select60 = (): void => {
    setSelected("60");
  };

  return (
    <WireframeCard title="Create your first event type" step={step} totalSteps={totalSteps}>
      <p className="mb-4 text-sm text-gray-500">Choose a default duration for your meetings.</p>
      <div className="space-y-3">
        <WireframeOptionCard
          title="15 minutes"
          description="Quick check-in or intro call"
          selected={selected === "15"}
          onClick={select15}
        />
        <WireframeOptionCard
          title="30 minutes"
          description="Standard meeting length"
          selected={selected === "30"}
          onClick={select30}
        />
        <WireframeOptionCard
          title="60 minutes"
          description="In-depth discussion"
          selected={selected === "60"}
          onClick={select60}
        />
      </div>
      <div className="pt-4">
        <WireframeButton onClick={onNext}>Continue</WireframeButton>
      </div>
    </WireframeCard>
  );
}

export function WireframeBookingLink({ step, totalSteps, onNext }: StepProps): React.JSX.Element {
  return (
    <WireframeCard title="Customize your booking link" step={step} totalSteps={totalSteps}>
      <p className="mb-4 text-sm text-gray-500">Choose a unique URL for your booking page.</p>
      <div className="flex items-center rounded-md border border-gray-300 bg-gray-50">
        <span className="px-3 text-sm text-gray-500">cal.com/</span>
        <div className="flex-1 border-l border-gray-300 bg-white px-3 py-2">
          <span className="text-sm text-gray-400">your-username</span>
        </div>
      </div>
      <WireframePlaceholder height="h-24" label="Link preview" className="mt-4" />
      <div className="pt-4">
        <WireframeButton onClick={onNext}>Continue</WireframeButton>
      </div>
    </WireframeCard>
  );
}

export function WireframeInviteDecision({ step, totalSteps, onNext, onSkip }: StepProps): React.JSX.Element {
  return (
    <WireframeCard title="Invite your team?" step={step} totalSteps={totalSteps}>
      <p className="mb-4 text-sm text-gray-500">
        Collaboration works better together. Would you like to invite team members now?
      </p>
      <WireframePlaceholder height="h-32" label="Team illustration" />
      <div className="space-y-3 pt-4">
        <WireframeButton onClick={onNext}>Yes, invite team members</WireframeButton>
        <WireframeButton onClick={onSkip ?? onNext} variant="secondary">
          Skip for now
        </WireframeButton>
      </div>
    </WireframeCard>
  );
}

export function WireframeTeamInvite({ step, totalSteps, onNext }: StepProps): React.JSX.Element {
  return (
    <WireframeCard title="Invite team members" step={step} totalSteps={totalSteps}>
      <p className="mb-4 text-sm text-gray-500">Enter email addresses to send invitations.</p>
      <div className="space-y-2">
        <WireframeInput placeholder="teammate1@company.com" />
        <WireframeInput placeholder="teammate2@company.com" />
        <WireframeInput placeholder="Add another email" />
      </div>
      <WireframePlaceholder height="h-10" label="Upload CSV" className="mt-3" />
      <div className="pt-4">
        <WireframeButton onClick={onNext}>Send Invites</WireframeButton>
      </div>
      <button onClick={onNext} className="mt-2 w-full text-center text-sm text-gray-500 hover:text-gray-700">
        Skip for now
      </button>
    </WireframeCard>
  );
}

export function WireframeDashboard({ step, totalSteps }: Omit<StepProps, "onNext">): React.JSX.Element {
  return (
    <WireframeCard title="Your first event type is ready!" step={step} totalSteps={totalSteps}>
      <p className="mb-4 text-sm text-gray-500">Your booking page is live and ready to share with others.</p>

      {/* Event type card - shows the created event */}
      <div className="rounded-lg border-2 border-green-200 bg-green-50 p-4">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-orange-500 text-white">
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
            <div className="font-medium text-gray-900">30 Minute Meeting</div>
            <div className="text-sm text-gray-500">30 min</div>
          </div>
          <div className="ml-auto">
            <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700">
              Ready
            </span>
          </div>
        </div>

        {/* Booking link */}
        <div className="flex items-center gap-2 rounded-md bg-white p-2">
          <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
            />
          </svg>
          <span className="flex-1 truncate text-sm text-gray-600">cal.com/your-username/30min</span>
          <button className="text-sm font-medium text-orange-500 hover:text-orange-600">Copy</button>
        </div>
      </div>

      {/* What's next section */}
      <div className="mt-4 rounded-lg bg-gray-50 p-3">
        <div className="mb-2 text-xs font-medium uppercase text-gray-500">From your dashboard you can:</div>
        <ul className="space-y-1 text-sm text-gray-600">
          <li className="flex items-center gap-2">
            <span className="text-gray-400">&#8226;</span> Create more event types
          </li>
          <li className="flex items-center gap-2">
            <span className="text-gray-400">&#8226;</span> View upcoming bookings
          </li>
          <li className="flex items-center gap-2">
            <span className="text-gray-400">&#8226;</span> Customize your availability
          </li>
        </ul>
      </div>

      <div className="pt-4">
        <a href="/event-types" className="block">
          <WireframeButton onClick={(): void => {}}>Go to Dashboard</WireframeButton>
        </a>
      </div>
      <a
        href="/wireframe/onboarding/signup"
        className="mt-2 block w-full text-center text-sm text-gray-500 hover:text-gray-700">
        Restart wireframe flow
      </a>
    </WireframeCard>
  );
}
