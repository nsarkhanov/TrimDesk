import { Request, Response } from 'express';

/**
 * Health check endpoint — liveness + readiness
 * GET /health
 */
export function healthController(_req: Request, res: Response): void {
  res.status(200).json({
    status: 'ok',
    service: 'TrimDesk',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
}
