export type ConversationStep =
  | "welcome"
  | "email"
  | "role"
  | "calendar"
  | "availability"
  | "event-type"
  | "booking-link"
  | "invite-decision"
  | "team-invite"
  | "complete";

export interface QuickReply {
  label: string;
  value: string;
}

export interface StepConfig {
  botMessage: string;
  quickReplies?: QuickReply[];
  richCard?: "availability" | "event-ready";
  inputType?: "text" | "none";
  inputPlaceholder?: string;
  nextStep: (response: string) => ConversationStep;
}

export const conversationScript: Record<ConversationStep, StepConfig> = {
  welcome: {
    botMessage:
      "Welcome! I'm Cal, your scheduling assistant. Let's get you set up in just a few minutes. First, what's your email?",
    inputType: "text",
    inputPlaceholder: "Enter your email...",
    quickReplies: [
      { label: "Continue with Google", value: "google" },
      { label: "Continue with SSO", value: "sso" },
    ],
    nextStep: () => "role",
  },

  email: {
    botMessage: "Great! What best describes how you'll use Cal.com?",
    quickReplies: [
      { label: "Individual", value: "individual" },
      { label: "Team Lead", value: "team" },
      { label: "Organization Admin", value: "org" },
    ],
    inputType: "none",
    nextStep: () => "calendar",
  },

  role: {
    botMessage: "Perfect! To check your availability automatically, let's connect your calendar.",
    quickReplies: [
      { label: "Google Calendar", value: "google" },
      { label: "Outlook", value: "outlook" },
      { label: "Skip for now", value: "skip" },
    ],
    inputType: "none",
    nextStep: () => "availability",
  },

  calendar: {
    botMessage: "Now let's set your typical working hours. When are you usually available?",
    richCard: "availability",
    inputType: "none",
    nextStep: () => "event-type",
  },

  availability: {
    botMessage: "What type of meetings do you want to offer first?",
    quickReplies: [
      { label: "15 minutes", value: "15" },
      { label: "30 minutes", value: "30" },
      { label: "60 minutes", value: "60" },
    ],
    inputType: "none",
    nextStep: () => "booking-link",
  },

  "event-type": {
    botMessage: "Your booking link will be cal.com/username. Want to customize it?",
    inputType: "text",
    inputPlaceholder: "Enter your username...",
    quickReplies: [{ label: "Use suggested", value: "suggested" }],
    nextStep: () => "invite-decision",
  },

  "booking-link": {
    botMessage: "Almost done! Want to invite team members now?",
    quickReplies: [
      { label: "Yes, invite team", value: "yes" },
      { label: "Skip for now", value: "skip" },
    ],
    inputType: "none",
    nextStep: (response: string) => {
      if (response === "yes") {
        return "team-invite";
      }
      return "complete";
    },
  },

  "invite-decision": {
    botMessage: "Enter the email addresses of the team members you'd like to invite.",
    inputType: "text",
    inputPlaceholder: "teammate@company.com",
    quickReplies: [{ label: "Done inviting", value: "done" }],
    nextStep: () => "complete",
  },

  "team-invite": {
    botMessage: "You're all set! Your first event type is ready. Share your link and start getting bookings!",
    richCard: "event-ready",
    inputType: "none",
    nextStep: () => "complete",
  },

  complete: {
    botMessage: "You're all set! Your first event type is ready. Share your link and start getting bookings!",
    richCard: "event-ready",
    inputType: "none",
    nextStep: () => "complete",
  },
};

// Helper to get the actual step progression (some steps map to different names)
export function getActualStep(step: ConversationStep): ConversationStep {
  // The step names in the script don't perfectly match the flow
  // This maps them correctly
  const stepMapping: Record<ConversationStep, ConversationStep> = {
    welcome: "welcome",
    email: "role", // After email, we ask about role
    role: "calendar", // After role, we connect calendar
    calendar: "availability", // After calendar, we set availability
    availability: "event-type", // After availability, we pick event type
    "event-type": "booking-link", // After event type, we set booking link
    "booking-link": "invite-decision", // After booking link, we ask about team
    "invite-decision": "team-invite", // If yes, go to team invite
    "team-invite": "complete", // After team invite, complete
    complete: "complete",
  };
  return stepMapping[step];
}
