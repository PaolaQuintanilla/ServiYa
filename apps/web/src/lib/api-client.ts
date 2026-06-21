import type {
  Booking,
  BookingRequestInput,
  Message,
  Review,
  ReviewInput,
  CurrentUser,
  PaginatedProviderSummary,
  ProviderDetail,
  ProviderProfileInput,
  ProviderServiceInput,
  ProviderServiceUpdate,
  RoleSelection,
  ServiceCategoryTree,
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

export interface ProviderSearchParams {
  lat: number;
  lng: number;
  radiusKm: number;
  categoryId?: string;
  page?: number;
  pageSize?: number;
}

export function getCategories(): Promise<ServiceCategoryTree[]> {
  return apiFetch<ServiceCategoryTree[]>('/categories');
}

export function searchProviders(
  params: ProviderSearchParams,
): Promise<PaginatedProviderSummary> {
  const sp = new URLSearchParams({
    lat: String(params.lat),
    lng: String(params.lng),
    radiusKm: String(params.radiusKm),
  });
  if (params.categoryId) sp.set('categoryId', params.categoryId);
  if (params.page) sp.set('page', String(params.page));
  if (params.pageSize) sp.set('pageSize', String(params.pageSize));
  return apiFetch<PaginatedProviderSummary>(`/providers?${sp.toString()}`);
}

export function getProvider(id: string): Promise<ProviderDetail> {
  return apiFetch<ProviderDetail>(`/providers/${id}`);
}

// --- Authenticated endpoints (Better Auth session cookie) ---

/** Set the current user's role during onboarding. Auth is the session cookie. */
export function setRole(body: RoleSelection): Promise<CurrentUser> {
  return apiFetch<CurrentUser>('/account/role', {
    method: 'POST',
    credentials: 'include',
    body: JSON.stringify(body),
  });
}

// --- "My provider" onboarding (session cookie) ---

/** The caller's own provider profile + services, or null if not set up. */
export function getMyProvider(): Promise<ProviderDetail | null> {
  return apiFetch<ProviderDetail | null>('/provider/profile', {
    credentials: 'include',
  });
}

export function saveMyProfile(
  body: ProviderProfileInput,
): Promise<ProviderDetail> {
  return apiFetch<ProviderDetail>('/provider/profile', {
    method: 'PUT',
    credentials: 'include',
    body: JSON.stringify(body),
  });
}

export function createMyService(
  body: ProviderServiceInput,
): Promise<ProviderDetail> {
  return apiFetch<ProviderDetail>('/provider/services', {
    method: 'POST',
    credentials: 'include',
    body: JSON.stringify(body),
  });
}

export function updateMyService(
  id: string,
  body: ProviderServiceUpdate,
): Promise<ProviderDetail> {
  return apiFetch<ProviderDetail>(`/provider/services/${id}`, {
    method: 'PATCH',
    credentials: 'include',
    body: JSON.stringify(body),
  });
}

export function deleteMyService(id: string): Promise<ProviderDetail> {
  return apiFetch<ProviderDetail>(`/provider/services/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  });
}

// --- Bookings (session cookie) ---

export function requestBooking(body: BookingRequestInput): Promise<Booking> {
  return apiFetch<Booking>('/bookings', {
    method: 'POST',
    credentials: 'include',
    body: JSON.stringify(body),
  });
}

export function listMyBookings(): Promise<Booking[]> {
  return apiFetch<Booking[]>('/bookings', { credentials: 'include' });
}

export function listIncomingBookings(): Promise<Booking[]> {
  return apiFetch<Booking[]>('/bookings/incoming', { credentials: 'include' });
}

export function getBooking(id: string): Promise<Booking> {
  return apiFetch<Booking>(`/bookings/${id}`, { credentials: 'include' });
}

export type BookingAction =
  | 'accept'
  | 'reject'
  | 'start'
  | 'complete'
  | 'cancel';

export function actOnBooking(id: string, action: BookingAction): Promise<Booking> {
  return apiFetch<Booking>(`/bookings/${id}/${action}`, {
    method: 'POST',
    credentials: 'include',
  });
}

// --- Messages (booking thread) ---

export function listMessages(bookingId: string): Promise<Message[]> {
  return apiFetch<Message[]>(`/bookings/${bookingId}/messages`, {
    credentials: 'include',
  });
}

export function sendMessage(bookingId: string, body: string): Promise<Message> {
  return apiFetch<Message>(`/bookings/${bookingId}/messages`, {
    method: 'POST',
    credentials: 'include',
    body: JSON.stringify({ body }),
  });
}

// --- Reviews ---

export function createReview(
  bookingId: string,
  body: ReviewInput,
): Promise<Review> {
  return apiFetch<Review>(`/bookings/${bookingId}/reviews`, {
    method: 'POST',
    credentials: 'include',
    body: JSON.stringify(body),
  });
}

/** Public — reviews about a provider. */
export function getProviderReviews(providerId: string): Promise<Review[]> {
  return apiFetch<Review[]>(`/providers/${providerId}/reviews`);
}
