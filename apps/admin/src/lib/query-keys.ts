/** Centralized TanStack Query keys — never construct keys ad hoc in components. */
export const queryKeys = {
  users: ['admin', 'users'] as const,
  providers: ['admin', 'providers'] as const,
  bookings: ['admin', 'bookings'] as const,
  auditLogs: ['admin', 'audit-logs'] as const,
  bookingMessages: (bookingId: string) =>
    ['admin', 'bookings', bookingId, 'messages'] as const,
};
