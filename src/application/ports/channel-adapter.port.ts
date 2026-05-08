import {
  ChannelIdentity,
  NormalizedMessage,
  OutboundMessage,
  Platform,
} from '../../shared/types/channel.types';

/**
 * Channel Adapter Interface (Port)
 * 
 * All channel integrations (WhatsApp, Telegram, Phone) implement this interface.
 * Adding a new platform requires only a new IChannelAdapter implementation —
 * no changes to core logic.
 */
export interface IChannelAdapter {
  platform: Platform;
  receiveMessage(rawPayload: unknown): NormalizedMessage;
  sendMessage(recipient: ChannelIdentity, message: OutboundMessage): Promise<void>;
  sendTypingIndicator(recipient: ChannelIdentity): Promise<void>;
  onMessage(callback: (msg: NormalizedMessage) => Promise<void>): void;
}
