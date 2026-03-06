"use client";

import { Button } from "@calcom/ui/components/button";
import { useState } from "react";

import type { QuickReply } from "./conversation-script";

interface ChatContainerProps {
  children: React.ReactNode;
  inputArea?: React.ReactNode;
}

interface ChatMessageProps {
  sender: "bot" | "user";
  children: React.ReactNode;
  opacity?: number;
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

function getMessageAlignment(isBot: boolean): string {
  if (isBot) {
    return "";
  }
  return "flex-row-reverse";
}

function getMessageStyle(isBot: boolean): string {
  if (isBot) {
    return "rounded-tl-sm bg-gray-100 text-gray-900";
  }
  return "rounded-tr-sm bg-orange-500 text-white";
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

export function ChatContainer({ children, inputArea }: ChatContainerProps): React.JSX.Element {
  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      {/* Header */}
      <div className="border-b border-gray-200 bg-white px-4 py-3">
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-500">
            <span className="text-sm font-bold text-white">C</span>
          </div>
          <div>
            <div className="font-medium text-gray-900">Cal</div>
            <div className="text-xs text-green-600">Online</div>
          </div>
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="mx-auto max-w-xl space-y-4">{children}</div>
      </div>

      {/* Input area */}
      {inputArea && (
        <div className="border-t border-gray-200 bg-white px-4 py-3">
          <div className="mx-auto max-w-xl">{inputArea}</div>
        </div>
      )}
    </div>
  );
}

export function ChatMessage({ sender, children, opacity = 1 }: ChatMessageProps): React.JSX.Element {
  const isBot = sender === "bot";

  return (
    <div className={`flex items-start gap-3 ${getMessageAlignment(isBot)}`} style={{ opacity }}>
      {isBot && (
        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-orange-500">
          <span className="text-sm font-bold text-white">C</span>
        </div>
      )}
      <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${getMessageStyle(isBot)}`}>{children}</div>
    </div>
  );
}

export function QuickReplies({ options, onSelect, disabled }: QuickRepliesProps): React.JSX.Element {
  return (
    <div className="ml-11 flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option.value}
          onClick={(): void => onSelect(option.value)}
          disabled={disabled}
          className="rounded-full border-2 border-orange-500 bg-white px-4 py-2 text-sm font-medium text-orange-500 transition-colors hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-50">
          {option.label}
        </button>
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
    <div className="flex items-center gap-2">
      <input
        type="text"
        value={value}
        onChange={(e: React.ChangeEvent<HTMLInputElement>): void => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        className="flex-1 rounded-full border border-gray-300 px-4 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 disabled:bg-gray-100"
      />
      <button
        onClick={handleSubmit}
        disabled={disabled || !value.trim()}
        className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-500 text-white transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50">
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
          />
        </svg>
      </button>
    </div>
  );
}

export function TypingIndicator(): React.JSX.Element {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-orange-500">
        <span className="text-sm font-bold text-white">C</span>
      </div>
      <div className="rounded-2xl rounded-tl-sm bg-gray-100 px-4 py-3">
        <div className="flex gap-1">
          <span className="inline-block h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:0ms]" />
          <span className="inline-block h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:150ms]" />
          <span className="inline-block h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:300ms]" />
        </div>
      </div>
    </div>
  );
}

export function RichCardAvailability({ onContinue }: RichCardAvailabilityProps): React.JSX.Element {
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
    <div className="ml-11 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="mb-3 text-sm font-medium text-gray-700">Set your availability</div>
      <div className="space-y-2">
        {(Object.keys(schedule) as Array<keyof typeof schedule>).map((day) => {
          let timeDisplay: React.JSX.Element;
          if (schedule[day]) {
            timeDisplay = <span className="text-sm text-gray-500">9:00am - 5:00pm</span>;
          } else {
            timeDisplay = <span className="text-sm text-gray-400">Unavailable</span>;
          }

          return (
            <div key={day} className="flex items-center gap-3">
              <button
                onClick={(): void => toggleDay(day)}
                className={`h-5 w-9 rounded-full transition-colors ${getToggleColor(schedule[day])}`}>
                <div
                  className={`h-4 w-4 transform rounded-full bg-white shadow transition-transform ${getToggleTransform(schedule[day])}`}
                />
              </button>
              <span className="w-24 text-sm text-gray-700">{day}</span>
              {timeDisplay}
            </div>
          );
        })}
      </div>
      <div className="mt-4">
        <Button onClick={onContinue} color="primary" className="w-full">
          Continue
        </Button>
      </div>
    </div>
  );
}

export function RichCardEventReady(): React.JSX.Element {
  return (
    <div className="ml-11 rounded-xl border-2 border-green-200 bg-green-50 p-4">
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

      <div className="mt-4">
        <a href="/event-types" className="block">
          <Button color="primary" className="w-full">
            Go to Dashboard
          </Button>
        </a>
      </div>
      <a
        href="/wireframe/onboarding-chat"
        className="mt-2 block w-full text-center text-sm text-gray-500 hover:text-gray-700">
        Restart chat flow
      </a>
    </div>
  );
}

export function SystemMessage({ children }: SystemMessageProps): React.JSX.Element {
  return (
    <div className="flex justify-center">
      <div className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-500">{children}</div>
    </div>
  );
}
