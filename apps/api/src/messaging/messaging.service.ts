import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import {
  redactContactInfo,
  type Message as MessageResponse,
  type MessageInput,
  type BookingStatus,
} from '@a-la-orden/validation';
import { PrismaService } from '../prisma/prisma.service';
import { BookingsService } from '../bookings/bookings.service';

// Bookings that still accept messages. Dead bookings (REJECTED/CANCELLED) are
// read-only. Contact info is redacted until the booking leaves REQUESTED.
const LIVE_STATUSES: BookingStatus[] = [
  'REQUESTED',
  'ACCEPTED',
  'IN_PROGRESS',
  'COMPLETED',
  'DISPUTED',
];

const MESSAGE_INCLUDE = {
  sender: { select: { name: true } },
} satisfies Prisma.MessageInclude;

type MessageRow = Prisma.MessageGetPayload<{ include: typeof MESSAGE_INCLUDE }>;

@Injectable()
export class MessagingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly bookings: BookingsService,
  ) {}

  /** Thread for a booking — participants only (404 otherwise). */
  async list(userId: string, bookingId: string): Promise<MessageResponse[]> {
    await this.bookings.getForParticipant(userId, bookingId);
    return this.fetchThread(bookingId);
  }

  /** Post a message — participants only; contact info redacted pre-confirmation. */
  async send(
    userId: string,
    bookingId: string,
    input: MessageInput,
  ): Promise<MessageResponse> {
    const { booking } = await this.bookings.getForParticipant(
      userId,
      bookingId,
    );
    if (!LIVE_STATUSES.includes(booking.status)) {
      throw new BadRequestException(
        `Cannot message a booking that is ${booking.status}`,
      );
    }

    // "Confirmed" = the provider has accepted; until then strip contact info.
    const confirmed = booking.status !== 'REQUESTED';
    const { text, redacted } = confirmed
      ? { text: input.body, redacted: false }
      : redactContactInfo(input.body);

    const row = await this.prisma.message.create({
      data: { bookingId, senderId: userId, body: text, redacted },
      include: MESSAGE_INCLUDE,
    });
    return this.toMessage(row);
  }

  /** Full thread, no participant check — for ADMIN moderation only. */
  listForAdmin(bookingId: string): Promise<MessageResponse[]> {
    return this.fetchThread(bookingId);
  }

  private async fetchThread(bookingId: string): Promise<MessageResponse[]> {
    const rows = await this.prisma.message.findMany({
      where: { bookingId },
      orderBy: { createdAt: 'asc' },
      include: MESSAGE_INCLUDE,
    });
    return rows.map((r) => this.toMessage(r));
  }

  private toMessage(m: MessageRow): MessageResponse {
    return {
      id: m.id,
      bookingId: m.bookingId,
      senderId: m.senderId,
      senderName: m.sender.name,
      body: m.body,
      redacted: m.redacted,
      createdAt: m.createdAt.toISOString(),
    };
  }
}
