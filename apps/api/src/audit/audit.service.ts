import { Injectable, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { auditContext } from './audit-context';

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Record a privileged action. Best-effort: never throws — a failed audit
   * write must not break the request it describes.
   */
  async log(
    actorId: string | null,
    action: string,
    targetType: string,
    targetId: string,
    metadata?: Record<string, unknown>,
  ): Promise<void> {
    const ctx = auditContext.getStore();
    try {
      await this.prisma.auditLog.create({
        data: {
          actorId,
          action,
          targetType,
          targetId,
          ip: ctx?.ip ?? null,
          userAgent: ctx?.userAgent ?? null,
          ...(metadata ? { metadata: metadata as Prisma.InputJsonValue } : {}),
        },
      });
    } catch (e) {
      this.logger.warn(
        `audit log failed (${action}): ${e instanceof Error ? e.message : String(e)}`,
      );
    }
  }
}
