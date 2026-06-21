import { BadRequestException, NotFoundException } from '@nestjs/common';
import { redactContactInfo, REDACTION } from '@a-la-orden/validation';
import { MessagingService } from './messaging.service';
import { PrismaService } from '../prisma/prisma.service';
import { BookingsService } from '../bookings/bookings.service';

function makeService(mocks: {
  getForParticipant?: jest.Mock;
  messageCreate?: jest.Mock;
  messageFindMany?: jest.Mock;
}) {
  const prisma = {
    message: {
      create: mocks.messageCreate ?? jest.fn(),
      findMany: mocks.messageFindMany ?? jest.fn(),
    },
  } as unknown as PrismaService;
  const bookings = {
    getForParticipant: mocks.getForParticipant ?? jest.fn(),
  } as unknown as BookingsService;
  return { service: new MessagingService(prisma, bookings), prisma, bookings };
}

const senderRow = (body: string, redacted: boolean) => ({
  id: '11111111-1111-1111-1111-111111111111',
  bookingId: 'b1',
  senderId: 'u1',
  body,
  redacted,
  createdAt: new Date('2026-01-01T00:00:00Z'),
  sender: { name: 'User One' },
});

describe('redactContactInfo', () => {
  it('redacts emails', () => {
    const r = redactContactInfo('reach me at a.b+x@example.com please');
    expect(r.redacted).toBe(true);
    expect(r.text).not.toContain('example.com');
    expect(r.text).toContain(REDACTION);
  });

  it('redacts phone numbers with separators', () => {
    const r = redactContactInfo('call 555-123-4567 tonight');
    expect(r.redacted).toBe(true);
    expect(r.text).not.toContain('4567');
  });

  it('redacts urls and social handles', () => {
    expect(redactContactInfo('see https://wa.me/15551234567').redacted).toBe(
      true,
    );
    expect(redactContactInfo('dm @my_handle').redacted).toBe(true);
  });

  it('leaves clean text and short numbers untouched', () => {
    const r = redactContactInfo('I have 3 rooms, budget 200');
    expect(r.redacted).toBe(false);
    expect(r.text).toBe('I have 3 rooms, budget 200');
  });
});

describe('MessagingService', () => {
  it('propagates 404 from the participant check on list', async () => {
    const { service } = makeService({
      getForParticipant: jest
        .fn()
        .mockRejectedValue(new NotFoundException('nope')),
    });
    await expect(service.list('intruder', 'b1')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('redacts contact info while the booking is REQUESTED', async () => {
    const create = jest.fn().mockResolvedValue(senderRow(REDACTION, true));
    const { service } = makeService({
      getForParticipant: jest.fn().mockResolvedValue({
        booking: { status: 'REQUESTED' },
        isSeeker: true,
      }),
      messageCreate: create,
    });
    const msg = await service.send('u1', 'b1', { body: 'call 555-123-4567' });
    expect(msg.redacted).toBe(true);
    const [[{ data }]] = create.mock.calls as Array<
      [{ data: { body: string; redacted: boolean } }]
    >;
    expect(data.redacted).toBe(true);
    expect(data.body).not.toContain('4567');
  });

  it('stores raw text once the booking is ACCEPTED', async () => {
    const create = jest
      .fn()
      .mockResolvedValue(senderRow('call 555-123-4567', false));
    const { service } = makeService({
      getForParticipant: jest.fn().mockResolvedValue({
        booking: { status: 'ACCEPTED' },
        isSeeker: false,
      }),
      messageCreate: create,
    });
    await service.send('u1', 'b1', { body: 'call 555-123-4567' });
    const [[{ data }]] = create.mock.calls as Array<
      [{ data: { body: string; redacted: boolean } }]
    >;
    expect(data.redacted).toBe(false);
    expect(data.body).toBe('call 555-123-4567');
  });

  it('rejects sending on a dead (CANCELLED) booking', async () => {
    const { service } = makeService({
      getForParticipant: jest.fn().mockResolvedValue({
        booking: { status: 'CANCELLED' },
        isSeeker: true,
      }),
    });
    await expect(
      service.send('u1', 'b1', { body: 'hello' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
