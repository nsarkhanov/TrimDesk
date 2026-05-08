/**
 * STT Provider Interface (Port)
 * 
 * Abstraction over Speech-to-Text providers.
 * Supported: OpenAI Whisper, Groq Whisper, local Whisper.
 */
export interface ISTTProvider {
  transcribe(audio: Buffer, mimeType: string, language?: string): Promise<string>;
}
