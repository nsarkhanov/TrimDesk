import express, { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { AppConfig } from '../config/config';
import { healthController } from './controllers/health.controller';

/**
 * Creates and configures the Express application.
 */
export function createApp(config: AppConfig, logger: any): Express {
  const app = express();

  // ── Global Middleware ──────────────────────
  app.use(helmet());
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // ── Request Logging ────────────────────────
  app.use((req, _res, next) => {
    logger.info({ method: req.method, path: req.path }, 'Incoming request');
    next();
  });

  // ── Routes ─────────────────────────────────
  app.get('/health', healthController);

  // Webhook routes (to be implemented)
  // app.post('/webhooks/whatsapp', whatsappWebhookHandler);
  // app.post('/webhooks/telegram', telegramWebhookHandler);
  // app.post('/webhooks/google-calendar', calendarWebhookHandler);

  // Admin routes (to be implemented)
  // app.get('/admin/appointments', adminAuth, listAppointments);
  // app.get('/admin/appointments/:bookingCode', adminAuth, getAppointment);

  return app;
}
