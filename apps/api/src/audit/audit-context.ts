import { AsyncLocalStorage } from 'node:async_hooks';
import type { Request, Response, NextFunction } from 'express';

export interface AuditContext {
  ip?: string;
  userAgent?: string;
}

/** Per-request audit context (ip / user-agent), populated by the middleware. */
export const auditContext = new AsyncLocalStorage<AuditContext>();

/**
 * Express middleware (runs before Nest routing) that opens an ALS scope for the
 * request so AuditService can read ip/user-agent without request-scoped DI.
 */
export function auditContextMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  auditContext.run({ ip: req.ip, userAgent: req.headers['user-agent'] }, () =>
    next(),
  );
}
