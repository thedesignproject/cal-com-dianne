"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  ChatContainer,
  ChatInput,
  ChatMessage,
  QuickReplies,
  RichCardAvailability,
  RichCardEventReady,
  SystemMessage,
  TypingIndicator,
} from "./chat-components";
import type { ConversationStep, QuickReply } from "./conversation-script";
import { conversationScript } from "./conversation-script";

interface Message {
  id: string;
  sender: "bot" | "user" | "system";
  content: string;
  quickReplies?: QuickReply[];
  richCard?: "availability" | "event-ready";
}

// The actual conversation flow
const CONVERSATION_FLOW: ConversationStep[] = [
  "welcome",
  "email", // role question
  "role", // calendar question
  "calendar", // availability question
  "availability", // event type question
  "event-type", // booking link question
  "booking-link", // invite decision question
  "invite-decision", // team invite (optional)
  "team-invite", // only if they said yes
  "complete",
];

export function ChatOnboardingView(): React.JSX.Element {
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const [inputDisabled, setInputDisabled] = useState(false);
  const [skipTeamInvite, setSkipTeamInvite] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const hasInitialized = useRef(false);

  const currentStep = CONVERSATION_FLOW[currentStepIndex];
  const currentConfig = conversationScript[currentStep];

  const addBotMessage = useCallback((config: (typeof conversationScript)[ConversationStep]): void => {
    setIsTyping(true);
    setInputDisabled(true);

    // Simulate typing delay
    setTimeout((): void => {
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: "bot",
          content: config.botMessage,
          quickReplies: config.quickReplies,
          richCard: config.richCard,
        },
      ]);
      setInputDisabled(false);
    }, 1000);
  }, []);

  // Scroll to bottom when messages change
  // biome-ignore lint/correctness/useExhaustiveDependencies: messages.length and isTyping are intentional triggers for scrolling
  useEffect((): void => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isTyping]);

  // Add initial bot message on mount
  useEffect((): void => {
    if (!hasInitialized.current) {
      hasInitialized.current = true;
      addBotMessage(conversationScript.welcome);
    }
  }, [addBotMessage]);

  const handleUserResponse = (response: string, displayText?: string): void => {
    // Add user message
    setMessages((prev) => [
      ...prev,
      {
        id: `user-${Date.now()}`,
        sender: "user",
        content: displayText || response,
      },
    ]);

    // Check for skip team invite
    if (currentStep === "booking-link" && response === "skip") {
      setSkipTeamInvite(true);
    }

    // Move to next step
    let nextIndex = currentStepIndex + 1;

    // Skip team-invite step if user chose to skip
    if (skipTeamInvite && CONVERSATION_FLOW[nextIndex] === "team-invite") {
      nextIndex++;
    }

    // Handle the case where we're at invite-decision and user skips
    if (currentStep === "booking-link" && response === "skip") {
      // Jump directly to complete
      nextIndex = CONVERSATION_FLOW.indexOf("complete");
    }

    if (nextIndex < CONVERSATION_FLOW.length) {
      setCurrentStepIndex(nextIndex);
      const nextStep = CONVERSATION_FLOW[nextIndex];
      const nextConfig = conversationScript[nextStep];

      // Add system message for certain transitions
      if (response === "google" && currentStep === "role") {
        setTimeout((): void => {
          setMessages((prev) => [
            ...prev,
            { id: `system-${Date.now()}`, sender: "system", content: "Google Calendar connected" },
          ]);
        }, 500);
      }

      setTimeout((): void => {
        addBotMessage(nextConfig);
      }, 300);
    }
  };

  const handleQuickReply = (value: string): void => {
    // Find the label for display
    const option = currentConfig.quickReplies?.find((r) => r.value === value);
    handleUserResponse(value, option?.label);
  };

  const handleTextInput = (text: string): void => {
    handleUserResponse(text);
  };

  const handleAvailabilityContinue = (): void => {
    handleUserResponse("availability-set", "I've set my availability");
  };

  // Calculate opacity for message fading
  const getMessageOpacity = (index: number, totalMessages: number): number => {
    const messagesFromEnd = totalMessages - 1 - index;
    if (messagesFromEnd <= 2) return 1;
    if (messagesFromEnd <= 4) return 0.6;
    return 0.3;
  };

  const isComplete = currentStep === "complete" && !isTyping;

  return (
    <ChatContainer
      inputArea={
        !isComplete &&
        currentConfig.inputType === "text" && (
          <ChatInput
            placeholder={currentConfig.inputPlaceholder}
            onSubmit={handleTextInput}
            disabled={inputDisabled}
          />
        )
      }>
      {messages.map((message, index) => {
        const opacity = getMessageOpacity(index, messages.length);

        if (message.sender === "system") {
          return (
            <div key={message.id} style={{ opacity }}>
              <SystemMessage>{message.content}</SystemMessage>
            </div>
          );
        }

        return (
          <div key={message.id} className="space-y-3">
            <ChatMessage sender={message.sender} opacity={opacity}>
              {message.content}
            </ChatMessage>

            {/* Show rich card for availability */}
            {message.richCard === "availability" && opacity === 1 && (
              <RichCardAvailability onContinue={handleAvailabilityContinue} />
            )}

            {/* Show rich card for completed event */}
            {message.richCard === "event-ready" && <RichCardEventReady />}

            {/* Show quick replies only for the last bot message */}
            {message.sender === "bot" &&
              message.quickReplies &&
              index === messages.length - 1 &&
              !isTyping && (
                <QuickReplies
                  options={message.quickReplies}
                  onSelect={handleQuickReply}
                  disabled={inputDisabled}
                />
              )}
          </div>
        );
      })}

      {isTyping && <TypingIndicator />}

      <div ref={messagesEndRef} />
    </ChatContainer>
  );
}
