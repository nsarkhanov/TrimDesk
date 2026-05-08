import 'dotenv/config';
import { createApp } from './infrastructure/http/app';
import { loadConfig } from './infrastructure/config/config';
import { createLogger } from './infrastructure/logging/logger';
import { TelegramAdapter } from './infrastructure/channels/telegram/telegram.adapter';
import { OpenAIProvider } from './infrastructure/llm/providers/openai.provider';
import { DialogueManager } from './domain/conversation/services/dialogue-manager.service';

async function bootstrap(): Promise<void> {
  const config = loadConfig();
  const logger = createLogger(config.logLevel);

  logger.info({ name: config.barbershopName }, '🚀 TrimDesk starting...');

  // Initialize the LLM Provider
  let llmProvider;
  if (config.llmProvider === 'openai') {
    llmProvider = new OpenAIProvider(
      config.llmApiKey || '',
      config.llmModel,
      config.llmBaseUrl
    );
  } else {
    logger.warn(`LLM provider ${config.llmProvider} is not fully implemented yet, defaulting to OpenAI API compatible mode`);
    llmProvider = new OpenAIProvider(
      config.llmApiKey || '',
      config.llmModel,
      config.llmBaseUrl
    );
  }

  // Initialize the Telegram Adapter
  let telegramAdapter;
  if (config.telegramBotToken) {
    telegramAdapter = new TelegramAdapter(config.telegramBotToken);
    
    const systemPrompt = `You are the official booking assistant for ${config.barbershopName}. 
Your only job is to help customers book, reschedule, or cancel haircut appointments.
Respond concisely and naturally in ${config.defaultLanguage}.
Do not pretend to be a human, but be polite.`;

    // Wire them together with DialogueManager
    new DialogueManager(telegramAdapter, llmProvider, systemPrompt);
  } else {
    logger.warn('No Telegram bot token found, skipping Telegram initialization');
  }

  const app = createApp(config, logger);

  app.listen(config.port, () => {
    logger.info({ port: config.port }, `✅ TrimDesk HTTP server is running on port ${config.port}`);
  });

  // Graceful shutdown
  const shutdown = async (signal: string) => {
    logger.info({ signal }, '⏹️  Shutting down gracefully...');
    process.exit(0);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

bootstrap().catch((err) => {
  console.error('❌ Fatal error during startup:', err);
  process.exit(1);
});
