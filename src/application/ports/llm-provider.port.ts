import { LLMMessage, LLMOptions, LLMResponse } from '../../shared/types/llm.types';

/**
 * LLM Provider Interface (Port)
 * 
 * Abstraction over LLM providers (OpenAI, Anthropic, Ollama, Groq).
 * Provider selection is configured via environment variables and
 * can be switched at runtime without code changes.
 */
export interface ILLMProvider {
  name: string;
  type: 'local' | 'api';
  chat(messages: LLMMessage[], options?: LLMOptions): Promise<LLMResponse>;
  transcribe?(audioBuffer: Buffer, mimeType: string): Promise<string>;
}
