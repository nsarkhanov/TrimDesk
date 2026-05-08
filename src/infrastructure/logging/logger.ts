import pino from 'pino';

/**
 * Creates a structured Pino logger instance.
 * Uses pino-pretty in development for human-readable output.
 */
export function createLogger(level: string = 'info'): pino.Logger {
  const isDev = process.env.NODE_ENV !== 'production';

  return pino({
    level,
    transport: isDev
      ? {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'SYS:standard',
            ignore: 'pid,hostname',
          },
        }
      : undefined,
  });
}
