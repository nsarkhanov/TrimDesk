/**
 * Channel Types — Shared across bounded contexts
 */

export type Platform = 'whatsapp' | 'telegram' | 'phone';

export interface ChannelIdentity {
  platform: Platform;
  senderId: string;
}

export interface NormalizedMessage {
  messageId: string;
  platform: Platform;
  senderId: ChannelIdentity;
  timestamp: Date;
  content: MessageContent;
}

export type MessageContent =
  | { type: 'text'; text: string }
  | { type: 'audio'; audioUrl: string; mimeType: string }
  | { type: 'command'; command: string };

export interface OutboundMessage {
  text?: string;
  audioUrl?: string;
  buttons?: Array<{
    id: string;
    label: string;
  }>;
}
