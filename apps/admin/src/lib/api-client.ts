import type {
  AdminUser,
  AdminProvider,
  AuditLog,
  Booking,
  Message,
} from '@a-la-orden/shared-types';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    // Admin calls are always authenticated via the session cookie.
    credentials: 'include',
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  });

  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = (await res.json()) as { message?: string };
      if (body?.message) detail = body.message;
    } catch {
      // non-JSON error body; keep statusText
    }
    throw new ApiError(res.status, `API ${res.status}: ${detail}`);
  }

  return res.json() as Promise<T>;
}

export function listUsers(): Promise<AdminUser[]> {
  return apiFetch<AdminUser[]>('/admin/users');
}

export function listProviders(): Promise<AdminProvider[]> {
  return apiFetch<AdminProvider[]>('/admin/providers');
}

export function listBookings(): Promise<Booking[]> {
  return apiFetch<Booking[]>('/admin/bookings');
}

export function listAuditLogs(): Promise<AuditLog[]> {
  return apiFetch<AuditLog[]>('/admin/audit-logs');
}

export function listBookingMessages(bookingId: string): Promise<Message[]> {
  return apiFetch<Message[]>(`/admin/bookings/${bookingId}/messages`);
}

export function setProviderAvailability(
  id: string,
  isAvailable: boolean,
): Promise<AdminProvider> {
  return apiFetch<AdminProvider>(`/admin/providers/${id}/availability`, {
    method: 'PATCH',
    body: JSON.stringify({ isAvailable }),
  });
}
