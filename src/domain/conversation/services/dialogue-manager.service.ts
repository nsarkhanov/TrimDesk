import { IChannelAdapter } from '../../../application/ports/channel-adapter.port';
import { ILLMProvider } from '../../../application/ports/llm-provider.port';
import { NormalizedMessage } from '../../../shared/types/channel.types';

/**
 * Dialogue Manager
 * 
 * Intercepts incoming messages, sends them to the LLM for intent processing
 * or conversational reply, and returns the response via the Channel Adapter.
 * 
 * (This is a simplified version for local testing without full session management/DB)
 */
export class DialogueManager {
  private conversationHistory: Record<string, { role: 'user' | 'assistant'; content: string }[]> = {};

  constructor(
    private readonly channelAdapter: IChannelAdapter,
    private readonly llmProvider: ILLMProvider,
    private readonly systemPrompt: string
  ) {
    this.channelAdapter.onMessage(this.handleIncomingMessage.bind(this));
    console.log(`✅ DialogueManager initialized with LLM: ${this.llmProvider.name} (${this.llmProvider.type})`);
  }

  async handleIncomingMessage(message: NormalizedMessage): Promise<void> {
    const sessionId = `${message.platform}:${message.senderId.senderId}`;
    
    if (!this.conversationHistory[sessionId]) {
      this.conversationHistory[sessionId] = [];
    }
    
    const history = this.conversationHistory[sessionId];

    let userText = '';
    if (message.content.type === 'text') {
      userText = message.content.text;
    } else if (message.content.type === 'command') {
      userText = message.content.command;
    } else {
      userText = '[User sent media]';
    }

    history.push({ role: 'user', content: userText });

    try {
      // Send typing indicator
      await this.channelAdapter.sendTypingIndicator(message.senderId);

      // Prepare messages for LLM
      const messages: any[] = [
        { role: 'system', content: this.systemPrompt },
        ...history.slice(-10), // Keep last 10 messages
      ];

      const response = await this.llmProvider.chat(messages);
      
      const replyText = response.content;
      history.push({ role: 'assistant', content: replyText });

      // Send reply
      await this.channelAdapter.sendMessage(message.senderId, { text: replyText });

    } catch (error) {
      console.error('DialogueManager Error:', error);
      await this.channelAdapter.sendMessage(message.senderId, { 
        text: 'Sorry, I encountered an internal error processing your request.' 
      });
    }
  }
}
