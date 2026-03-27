"use client";

import { useLocale } from "@calcom/lib/hooks/useLocale";
import { Button } from "@calcom/ui/components/button";
import { useState } from "react";

import type { QuickReply } from "./chat-types";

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

interface SystemMessageProps {
  children: React.ReactNode;
}

export function ChatContainer({ children, inputArea }: ChatContainerProps): React.JSX.Element {
  return (
    <div className="flex min-h-screen flex-col bg-default">
      <div className="flex flex-1 flex-col overflow-y-auto px-4 py-6">
        <div className="mx-auto mt-auto w-full max-w-2xl space-y-6">{children}</div>
      </div>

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

export function ChatInput({ placeholder, onSubmit, disabled }: ChatInputProps): React.JSX.Element {
  const { t } = useLocale();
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
        placeholder={placeholder ?? t("chat_type_a_message")}
        disabled={disabled}
        className="text-default placeholder:text-muted flex-1 bg-transparent px-4 py-3 text-sm focus:outline-none disabled:cursor-not-allowed"
      />
      <button
        type="button"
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

export function SystemMessage({ children }: SystemMessageProps): React.JSX.Element {
  return (
    <div className="flex justify-center">
      <div className="text-muted px-3 py-1 text-xs">{children}</div>
    </div>
  );
}
