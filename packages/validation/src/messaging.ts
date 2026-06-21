import { z } from 'zod';

/** Placeholder substituted for contact info before a booking is confirmed. */
export const REDACTION = '▒▒▒';

// Contact-info patterns (best-effort, server-side). Order matters: emails/URLs
// are removed before the phone pass so their digits aren't matched as a number,
// and handles run last so they don't eat a preceding phone.
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const URL = /\b(?:https?:\/\/|www\.|wa\.me\/|t\.me\/)\S+/gi;
const PHONE = /\+?\d[\d\s().-]{5,}\d/g;
const HANDLE = /(^|[^\w@])@[A-Za-z0-9_.]{2,}/g;

/**
 * Strip phone numbers, emails, URLs and social handles from a message body.
 * Returns the cleaned text and whether anything was removed. Used to block
 * off-platform contact exchange until a booking is confirmed.
 */
export function redactContactInfo(input: string): {
  text: string;
  redacted: boolean;
} {
  let redacted = false;
  const mark = () => {
    redacted = true;
    return REDACTION;
  };

  let out = input.replace(EMAIL, mark).replace(URL, mark);
  out = out.replace(PHONE, (m) => {
    const digits = (m.match(/\d/g) ?? []).length;
    if (digits < 7) return m; // too short to be a phone number
    redacted = true;
    return REDACTION;
  });
  out = out.replace(HANDLE, (_m, lead: string) => {
    redacted = true;
    return `${lead}${REDACTION}`;
  });

  return { text: out, redacted };
}

/** A message a participant sends on a booking thread. */
export const messageInputSchema = z.object({
  body: z.string().trim().min(1, 'Message cannot be empty').max(2000),
});

export type MessageInput = z.infer<typeof messageInputSchema>;

/** A message as returned by the API (createdAt is an ISO string). */
export const messageSchema = z.object({
  id: z.string().uuid(),
  bookingId: z.string().uuid(),
  senderId: z.string(),
  senderName: z.string(),
  body: z.string(),
  redacted: z.boolean(),
  createdAt: z.string(),
});

export type Message = z.infer<typeof messageSchema>;
