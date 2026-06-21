import type { ProviderSearchParams } from './api-client';

/** Centralized TanStack Query keys — never construct keys ad hoc in components. */
export const queryKeys = {
  currentUser: ['auth', 'me'] as const,
  myProvider: ['provider', 'me'] as const,
  categories: ['categories'] as const,
  providers: {
    search: (params: ProviderSearchParams) =>
      ['providers', 'search', params] as const,
    detail: (id: string) => ['providers', 'detail', id] as const,
  },
  bookings: {
    mine: ['bookings', 'mine'] as const,
    incoming: ['bookings', 'incoming'] as const,
    detail: (id: string) => ['bookings', 'detail', id] as const,
  },
  reviews: {
    forProvider: (id: string) => ['reviews', 'provider', id] as const,
  },
  messages: {
    thread: (bookingId: string) => ['messages', bookingId] as const,
  },
};
