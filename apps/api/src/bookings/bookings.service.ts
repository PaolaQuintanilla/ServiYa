import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type {
  Booking as BookingResponse,
  BookingRequestInput,
  BookingStatus,
} from '@a-la-orden/validation';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

const BOOKING_INCLUDE = {
  service: { select: { title: true } },
  provider: { select: { displayName: true } },
  seeker: { select: { name: true } },
} satisfies Prisma.BookingInclude;

type BookingRow = Prisma.BookingGetPayload<{ include: typeof BOOKING_INCLUDE }>;

@Injectable()
export class BookingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  /** Seeker requests a booking for a specific (active) service. */
  async create(
    seekerId: string,
    input: BookingRequestInput,
  ): Promise<BookingResponse> {
    const service = await this.prisma.providerService.findFirst({
      where: { id: input.serviceId, isActive: true },
      include: { provider: { select: { id: true, userId: true } } },
    });
    if (!service) {
      throw new NotFoundException('Service not found');
    }
    if (service.provider.userId === seekerId) {
      throw new BadRequestException('You cannot book your own service');
    }

    const booking = await this.prisma.booking.create({
      data: {
        seekerId,
        providerId: service.providerId,
        serviceId: service.id,
        scheduledAt: input.scheduledAt,
        address: input.address,
        lat: input.lat,
        lng: input.lng,
        note: input.note,
        quotedAmount: service.priceAmount,
        currency: service.currency,
      },
      include: BOOKING_INCLUDE,
    });
    return this.toDetail(booking);
  }

  /** Bookings the caller requested (seeker view). */
  async listMine(seekerId: string): Promise<BookingResponse[]> {
    const rows = await this.prisma.booking.findMany({
      where: { seekerId },
      orderBy: { createdAt: 'desc' },
      include: BOOKING_INCLUDE,
    });
    return rows.map((r) => this.toDetail(r));
  }

  /** Bookings for the caller's provider profile (provider view). */
  async listIncoming(userId: string): Promise<BookingResponse[]> {
    const profile = await this.prisma.providerProfile.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (!profile) return [];
    const rows = await this.prisma.booking.findMany({
      where: { providerId: profile.id },
      orderBy: { createdAt: 'desc' },
      include: BOOKING_INCLUDE,
    });
    return rows.map((r) => this.toDetail(r));
  }

  /** A single booking — only a participant (seeker or provider owner) may read it. */
  async getOne(userId: string, bookingId: string): Promise<BookingResponse> {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: BOOKING_INCLUDE,
    });
    if (
      !booking ||
      (booking.seekerId !== userId &&
        !(await this.isProviderOwner(this.prisma, userId, booking.providerId)))
    ) {
      throw new NotFoundException(`Booking ${bookingId} not found`);
    }
    return this.toDetail(booking);
  }

  /**
   * Load a booking for a caller who must be a participant (seeker or the
   * provider's owner). Throws 404 otherwise (don't reveal it exists). Exposed
   * so the messaging module can authorize without querying bookings directly.
   */
  async getForParticipant(
    userId: string,
    bookingId: string,
  ): Promise<{ booking: Prisma.BookingGetPayload<object>; isSeeker: boolean }> {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
    });
    const isSeeker = booking?.seekerId === userId;
    if (
      !booking ||
      (!isSeeker &&
        !(await this.isProviderOwner(this.prisma, userId, booking.providerId)))
    ) {
      throw new NotFoundException(`Booking ${bookingId} not found`);
    }
    return { booking, isSeeker };
  }

  // --- provider transitions ---

  accept(userId: string, id: string): Promise<BookingResponse> {
    return this.providerTransition(userId, id, ['REQUESTED'], 'ACCEPTED', {
      acceptedAt: new Date(),
    });
  }

  reject(userId: string, id: string): Promise<BookingResponse> {
    return this.providerTransition(userId, id, ['REQUESTED'], 'REJECTED', {});
  }

  start(userId: string, id: string): Promise<BookingResponse> {
    return this.providerTransition(userId, id, ['ACCEPTED'], 'IN_PROGRESS', {});
  }

  complete(userId: string, id: string): Promise<BookingResponse> {
    return this.providerTransition(
      userId,
      id,
      ['IN_PROGRESS'],
      'COMPLETED',
      { completedAt: new Date() },
      // Count the finished job toward the provider's profile.
      (tx, providerId) =>
        tx.providerProfile.update({
          where: { id: providerId },
          data: { totalJobs: { increment: 1 } },
        }),
    );
  }

  /** Seeker cancels before completion. */
  async cancel(userId: string, id: string): Promise<BookingResponse> {
    const result = await this.prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({ where: { id } });
      if (!booking || booking.seekerId !== userId) {
        throw new NotFoundException(`Booking ${id} not found`);
      }
      this.assertSource(booking.status, ['REQUESTED', 'ACCEPTED'], 'cancel');
      const updated = await tx.booking.update({
        where: { id },
        data: { status: 'CANCELLED' },
        include: BOOKING_INCLUDE,
      });
      return this.toDetail(updated);
    });
    await this.audit.log(userId, 'BOOKING_CANCELLED', 'Booking', id);
    return result;
  }

  // --- helpers ---

  private async providerTransition(
    userId: string,
    id: string,
    from: BookingStatus[],
    to: BookingStatus,
    stamps: Prisma.BookingUpdateInput,
    extra?: (
      tx: Prisma.TransactionClient,
      providerId: string,
    ) => Promise<unknown>,
  ): Promise<BookingResponse> {
    const result = await this.prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({ where: { id } });
      if (
        !booking ||
        !(await this.isProviderOwner(tx, userId, booking.providerId))
      ) {
        throw new NotFoundException(`Booking ${id} not found`);
      }
      this.assertSource(booking.status, from, to.toLowerCase());
      const updated = await tx.booking.update({
        where: { id },
        data: { status: to, ...stamps },
        include: BOOKING_INCLUDE,
      });
      if (extra) await extra(tx, booking.providerId);
      return this.toDetail(updated);
    });
    await this.audit.log(userId, `BOOKING_${to}`, 'Booking', id);
    return result;
  }

  private assertSource(
    current: BookingStatus,
    allowed: BookingStatus[],
    action: string,
  ): void {
    if (!allowed.includes(current)) {
      throw new BadRequestException(
        `Cannot ${action} a booking that is ${current}`,
      );
    }
  }

  private async isProviderOwner(
    client: Pick<PrismaService, 'providerProfile'> | Prisma.TransactionClient,
    userId: string,
    providerId: string,
  ): Promise<boolean> {
    const profile = await client.providerProfile.findFirst({
      where: { id: providerId, userId },
      select: { id: true },
    });
    return profile !== null;
  }

  private toDetail(b: BookingRow): BookingResponse {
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
