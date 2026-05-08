/**
 * LLM Types — Provider abstraction and structured output schemas
 */

export type LLMProviderType = 'openai' | 'anthropic' | 'ollama' | 'groq';

export interface LLMMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LLMOptions {
  temperature?: number;
  maxTokens?: number;
  responseFormat?: 'text' | 'json';
}

export interface LLMResponse {
  content: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

/** Structured output from intent classification */
export type Intent = 'BOOK' | 'RESCHEDULE' | 'CANCEL' | 'STATUS' | 'UNKNOWN';

export interface IntentExtractionResult {
  intent: Intent;
  confidence: number;
  slots: {
    date?: string;
    time?: string;
    serviceType?: string;
    bookingCode?: string;
    customerName?: string;
  };
  missingSlots: string[];
  responseText: string;
}

/** Dialogue state machine states */
export type DialogueState =
  | 'IDLE'
  | 'COLLECTING_SLOTS'
  | 'CONFIRMING'
  | 'WAITING_BARBER'
  | 'CONFIRMED'
  | 'RESCHEDULING'
  | 'CANCELLED';
