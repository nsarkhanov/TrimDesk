import { OpenAI } from 'openai';
import { ILLMProvider } from '../../../application/ports/llm-provider.port';
import { LLMMessage, LLMOptions, LLMResponse } from '../../../shared/types/llm.types';

export class OpenAIProvider implements ILLMProvider {
  public readonly name = 'openai';
  public readonly type = 'api';
  private readonly client: OpenAI;

  constructor(
    private readonly apiKey: string,
    private readonly defaultModel: string,
    private readonly baseUrl?: string
  ) {
    this.client = new OpenAI({
      apiKey: this.apiKey,
      baseURL: this.baseUrl,
    });
  }

  async chat(messages: LLMMessage[], options?: LLMOptions): Promise<LLMResponse> {
    try {
      const response = await this.client.chat.completions.create({
        model: this.defaultModel,
        messages: messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
        temperature: options?.temperature ?? 0.7,
        max_tokens: options?.maxTokens,
        response_format: options?.responseFormat === 'json' ? { type: 'json_object' } : undefined,
      });

      const choice = response.choices[0];
      if (!choice || !choice.message.content) {
        throw new Error('LLM returned an empty response');
      }

      return {
        content: choice.message.content,
        usage: response.usage
          ? {
              promptTokens: response.usage.prompt_tokens,
              completionTokens: response.usage.completion_tokens,
              totalTokens: response.usage.total_tokens,
            }
          : undefined,
      };
    } catch (error) {
      console.error('OpenAI LLM error:', error);
      throw error;
    }
  }
}
