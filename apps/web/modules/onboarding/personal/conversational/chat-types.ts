export interface QuickReply {
  label: string;
  value: string;
}

export type MessageSender = "bot" | "user" | "system";

export interface ChatMessageData {
  id: string;
  sender: MessageSender;
  content: string;
  quickReplies?: QuickReply[];
  richCard?: string;
}
