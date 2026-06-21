'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { listMyBookings } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-keys';
import { BookingStatusBadge } from '@/components/booking/booking-status-badge';
import { Card, CardContent } from '@/components/ui/card';

export default function MyBookingsPage() {
  const { data: bookings, isPending } = useQuery({
    queryKey: queryKeys.bookings.mine,
    queryFn: listMyBookings,
  });

  if (isPending) {
    return (
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12 text-sm text-muted-foreground">
        Loading…
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12">
      <h1 className="text-2xl font-semibold">Your bookings</h1>
      <div className="mt-6 flex flex-col gap-3">
        {!bookings || bookings.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No bookings yet. Browse providers to request one.
          </p>
        ) : (
          bookings.map((b) => (
            <Link key={b.id} href={`/bookings/${b.id}`}>
              <Card className="transition-colors hover:border-primary/50 hover:bg-muted/40">
                <CardContent className="flex items-center justify-between gap-4 p-4">
                  <div className="min-w-0">
                    <p className="font-medium">{b.serviceTitle}</p>
                    <p className="text-sm text-muted-foreground">
                      {b.providerDisplayName} ·{' '}
                      {new Date(b.scheduledAt).toLocaleString()}
                    </p>
                  </div>
                  <BookingStatusBadge status={b.status} />
                </CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>
    </main>
  );
}
