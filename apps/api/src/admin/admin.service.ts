import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type {
  AdminUser,
  AdminProvider,
  AuditLog,
  Booking as BookingResponse,
} from '@a-la-orden/validation';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

/** Newest-first row cap for the read-only admin tables. */
const LIST_LIMIT = 100;

const BOOKING_INCLUDE = {
  service: { select: { title: true } },
  provider: { select: { displayName: true } },
  seeker: { select: { name: true } },
} satisfies Prisma.BookingInclude;

type BookingRow = Prisma.BookingGetPayload<{ include: typeof BOOKING_INCLUDE }>;

const PROVIDER_INCLUDE = {
  user: { select: { email: true } },
} satisfies Prisma.ProviderProfileInclude;

type ProviderRow = Prisma.ProviderProfileGetPayload<{
  include: typeof PROVIDER_INCLUDE;
}>;

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async listUsers(): Promise<AdminUser[]> {
    const rows = await this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      take: LIST_LIMIT,
    });
    return rows.map((u) => ({
      id: u.id,
      email: u.email,
      name: u.name,
      role: u.role,
      onboardingComplete: u.onboardedAt !== null,
      twoFactorEnabled: u.twoFactorEnabled,
      createdAt: u.createdAt.toISOString(),
    }));
  }

  async listProviders(): Promise<AdminProvider[]> {
    const rows = await this.prisma.providerProfile.findMany({
      orderBy: { createdAt: 'desc' },
      take: LIST_LIMIT,
      include: PROVIDER_INCLUDE,
    });
    return rows.map((p) => this.toProvider(p));
  }

  async listBookings(): Promise<BookingResponse[]> {
    const rows = await this.prisma.booking.findMany({
      orderBy: { createdAt: 'desc' },
      take: LIST_LIMIT,
      include: BOOKING_INCLUDE,
    });
    return rows.map((b) => this.toBookingDetail(b));
  }

  async listAuditLogs(): Promise<AuditLog[]> {
    const rows = await this.prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: LIST_LIMIT,
    });
    return rows.map((a) => ({
      id: a.id,
      actorId: a.actorId,
      action: a.action,
      targetType: a.targetType,
      targetId: a.targetId,
      ip: a.ip,
      createdAt: a.createdAt.toISOString(),
    }));
  }

  /** Moderation: force a provider on/offline. Audited. */
  async setProviderAvailability(
    adminId: string,
    providerId: string,
    isAvailable: boolean,
  ): Promise<AdminProvider> {
    const exists = await this.prisma.providerProfile.findUnique({
      where: { id: providerId },
      select: { id: true },
    });
    if (!exists) {
      throw new NotFoundException(`Provider ${providerId} not found`);
    }
    await this.prisma.providerProfile.update({
      where: { id: providerId },
      data: { isAvailable },
    });
    const updated = await this.prisma.providerProfile.update({
      where: { id: providerId },
      data: { isAvailable },
      include: PROVIDER_INCLUDE,
    });
    await this.audit.log(
      adminId,
      'PROVIDER_AVAILABILITY_SET',
      'ProviderProfile',
      providerId,
      { isAvailable },
    );
    return this.toProvider(updated);
  }

  private toProvider(p: ProviderRow): AdminProvider {
    return {
      id: p.id,
      userId: p.userId,
      ownerEmail: p.user.email,
      displayName: p.displayName,
      avgRating: Number(p.avgRating),
      totalJobs: p.totalJobs,
      serviceRadiusKm: p.serviceRadiusKm,
      isAvailable: p.isAvailable,
      createdAt: p.createdAt.toISOString(),
    };
  }

  private toBookingDetail(b: BookingRow): BookingResponse {
    return {
      id: b.id,
      status: b.status,
      scheduledAt: b.scheduledAt.toISOString(),
      address: b.address,
      lat: b.lat,
      lng: b.lng,
      note: b.note,
      quotedAmount: b.quotedAmount === null ? null : Number(b.quotedAmount),
      currency: b.currency,
      createdAt: b.createdAt.toISOString(),
      acceptedAt: b.acceptedAt ? b.acceptedAt.toISOString() : null,
      completedAt: b.completedAt ? b.completedAt.toISOString() : null,
      serviceId: b.serviceId,
      serviceTitle: b.service.title,
      providerId: b.providerId,
      providerDisplayName: b.provider.displayName,
      seekerId: b.seekerId,
      seekerName: b.seeker.name,
    };
  }
}
