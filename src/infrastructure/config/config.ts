import { z } from 'zod';

const configSchema = z.object({
  // Server
  nodeEnv: z.enum(['development', 'production', 'test']).default('development'),
  port: z.coerce.number().default(3000),
  logLevel: z.enum(['trace', 'debug', 'info', 'warn', 'error', 'fatal']).default('info'),

  // Channels
  whatsappToken: z.string().optional(),
  whatsappPhoneNumberId: z.string().optional(),
  whatsappWebhookSecret: z.string().optional(),
  whatsappVerifyToken: z.string().optional(),
  telegramBotToken: z.string().optional(),
  telegramWebhookSecret: z.string().optional(),
  telegramWebhookUrl: z.string().optional(),

  // Google Calendar
  googleServiceAccountJson: z.string().optional(),
  googleCalendarId: z.string().default('primary'),
  googleWebhookUrl: z.string().optional(),

  // LLM
  llmProvider: z.enum(['openai', 'anthropic', 'ollama', 'groq']).default('openai'),
  llmApiKey: z.string().optional(),
  llmModel: z.string().default('gpt-4o'),
  llmFallbackProvider: z.string().optional(),
  llmFallbackModel: z.string().optional(),
  llmBaseUrl: z.string().optional(),

  // STT
  sttProvider: z.enum(['whisper-api', 'groq', 'local-whisper']).default('whisper-api'),
  sttApiKey: z.string().optional(),

  // Barbershop
  barbershopName: z.string().default('My Barbershop'),
  workingHoursStart: z.string().default('09:00'),
  workingHoursEnd: z.string().default('19:00'),
  workingDays: z.string().default('MON,TUE,WED,THU,FRI,SAT'),
  slotDurationMinutes: z.coerce.number().default(30),
  slotBufferMinutes: z.coerce.number().default(0),
  defaultLanguage: z.string().default('az'),

  // Database
  databaseUrl: z.string().optional(),
  databasePoolMin: z.coerce.number().default(2),
  databasePoolMax: z.coerce.number().default(10),

  // Redis
  redisUrl: z.string().default('redis://localhost:6379'),
  redisSessionTtlSeconds: z.coerce.number().default(86400),

  // Security
  jwtSecret: z.string().optional(),
  adminApiKey: z.string().optional(),
  conversationLogRetentionDays: z.coerce.number().default(90),
});

export type AppConfig = z.infer<typeof configSchema>;

/**
 * Load and validate configuration from environment variables.
 * Uses Zod for schema validation with sensible defaults.
 */
export function loadConfig(): AppConfig {
  return configSchema.parse({
    nodeEnv: process.env.NODE_ENV,
    port: process.env.PORT,
    logLevel: process.env.LOG_LEVEL,

    whatsappToken: process.env.WHATSAPP_TOKEN,
    whatsappPhoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID,
    whatsappWebhookSecret: process.env.WHATSAPP_WEBHOOK_SECRET,
    whatsappVerifyToken: process.env.WHATSAPP_VERIFY_TOKEN,
    telegramBotToken: process.env.TELEGRAM_BOT_TOKEN,
    telegramWebhookSecret: process.env.TELEGRAM_WEBHOOK_SECRET,
    telegramWebhookUrl: process.env.TELEGRAM_WEBHOOK_URL,

    googleServiceAccountJson: process.env.GOOGLE_SERVICE_ACCOUNT_JSON,
    googleCalendarId: process.env.GOOGLE_CALENDAR_ID,
    googleWebhookUrl: process.env.GOOGLE_WEBHOOK_URL,

    llmProvider: process.env.LLM_PROVIDER,
    llmApiKey: process.env.LLM_API_KEY,
    llmModel: process.env.LLM_MODEL,
    llmFallbackProvider: process.env.LLM_FALLBACK_PROVIDER,
    llmFallbackModel: process.env.LLM_FALLBACK_MODEL,
    llmBaseUrl: process.env.LLM_BASE_URL,

    sttProvider: process.env.STT_PROVIDER,
    sttApiKey: process.env.STT_API_KEY,

    barbershopName: process.env.BARBERSHOP_NAME,
    workingHoursStart: process.env.WORKING_HOURS_START,
    workingHoursEnd: process.env.WORKING_HOURS_END,
    workingDays: process.env.WORKING_DAYS,
    slotDurationMinutes: process.env.SLOT_DURATION_MINUTES,
    slotBufferMinutes: process.env.SLOT_BUFFER_MINUTES,
    defaultLanguage: process.env.DEFAULT_LANGUAGE,

    databaseUrl: process.env.DATABASE_URL,
    databasePoolMin: process.env.DATABASE_POOL_MIN,
    databasePoolMax: process.env.DATABASE_POOL_MAX,

    redisUrl: process.env.REDIS_URL,
    redisSessionTtlSeconds: process.env.REDIS_SESSION_TTL_SECONDS,

    jwtSecret: process.env.JWT_SECRET,
    adminApiKey: process.env.ADMIN_API_KEY,
    conversationLogRetentionDays: process.env.CONVERSATION_LOG_RETENTION_DAYS,
  });
}
