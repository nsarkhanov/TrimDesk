import TelegramBot from 'node-telegram-bot-api';
import { IChannelAdapter } from '../../../application/ports/channel-adapter.port';
import {
  ChannelIdentity,
  NormalizedMessage,
  OutboundMessage,
  Platform,
} from '../../../shared/types/channel.types';

export class TelegramAdapter implements IChannelAdapter {
  public readonly platform: Platform = 'telegram';
  private bot: TelegramBot;
  private messageCallback?: (msg: NormalizedMessage) => Promise<void>;

  constructor(token: string) {
    if (!token) {
      throw new Error('Telegram bot token is required');
    }
    // Set polling to true for local development
    this.bot = new TelegramBot(token, { polling: true });

    this.bot.on('message', async (msg) => {
      try {
        const normalized = this.receiveMessage(msg);
        if (this.messageCallback) {
          await this.messageCallback(normalized);
        }
      } catch (err) {
        console.error('Error processing Telegram message:', err);
      }
    });

    console.log('✅ Telegram bot adapter initialized in polling mode');
  }

  public onMessage(callback: (msg: NormalizedMessage) => Promise<void>): void {
    this.messageCallback = callback;
  }

  receiveMessage(rawPayload: TelegramBot.Message): NormalizedMessage {
    const msg = rawPayload;
    if (!msg.from) {
      throw new Error('Message from unknown sender');
    }

    const senderId: ChannelIdentity = {
      platform: this.platform,
      senderId: msg.from.id.toString(),
    };

    let content: any;
    if (msg.text) {
      if (msg.text.startsWith('/')) {
        content = { type: 'command', command: msg.text };
      } else {
        content = { type: 'text', text: msg.text };
      }
    } else if (msg.voice) {
      content = { type: 'audio', audioUrl: msg.voice.file_id, mimeType: msg.voice.mime_type };
    } else {
      content = { type: 'text', text: '[Unsupported message type]' };
    }

    return {
      messageId: msg.message_id.toString(),
      platform: this.platform,
      senderId,
      timestamp: new Date(msg.date * 1000),
      content,
    };
  }

  async sendMessage(recipient: ChannelIdentity, message: OutboundMessage): Promise<void> {
    if (recipient.platform !== this.platform) {
      throw new Error(`Cannot send message to ${recipient.platform} using TelegramAdapter`);
    }

    const chatId = recipient.senderId;
    const options: TelegramBot.SendMessageOptions = {};

    if (message.buttons && message.buttons.length > 0) {
      options.reply_markup = {
        inline_keyboard: message.buttons.map((btn) => [
          {
            text: btn.label,
            callback_data: btn.id,
          },
        ]),
      };
    }

    if (message.text) {
      await this.bot.sendMessage(chatId, message.text, options);
    }
    if (message.audioUrl) {
      // audioUrl might be a file_id from telegram
      await this.bot.sendVoice(chatId, message.audioUrl);
    }
  }

  async sendTypingIndicator(recipient: ChannelIdentity): Promise<void> {
    if (recipient.platform !== this.platform) {
      throw new Error(`Cannot send typing indicator to ${recipient.platform} using TelegramAdapter`);
    }
    await this.bot.sendChatAction(recipient.senderId, 'typing');
  }
}
