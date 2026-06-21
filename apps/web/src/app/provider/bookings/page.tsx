'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { Booking } from '@a-la-orden/shared-types';
import {
  actOnBooking,
  listIncomingBookings,
  type BookingAction,
} from '@/lib/api-client';
import { queryKeys } from '@/lib/query-keys';
import { BookingStatusBadge } from '@/components/booking/booking-status-badge';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function ProviderBookingsPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const { data: bookings, isPending, isError } = useQuery({
    queryKey: queryKeys.bookings.incoming,
    queryFn: listIncomingBookings,
    retry: false,
  });

  // Non-providers (403) shouldn't see this page.
  useEffect(() => {
    if (isError) router.replace('/account');
  }, [isError, router]);

  const act = async (id: string, action: BookingAction) => {
    await actOnBooking(id, action);
    await qc.invalidateQueries({ queryKey: queryKeys.bookings.incoming });
  };

  if (isPending || isError) {
    return (
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12 text-sm text-muted-foreground">
        Loading…
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12">
      <h1 className="text-2xl font-semibold">Incoming bookings</h1>
      <div className="mt-6 flex flex-col gap-3">
        {!bookings || bookings.length === 0 ? (
          <p className="text-sm text-muted-foreground">No requests yet.</p>
        ) : (
          bookings.map((b) => <Row key={b.id} booking={b} onAct={act} />)
        )}
      </div>
    </main>
  );
}

function Row({
  booking: b,
  onAct,
}: {
  booking: Booking;
  onAct: (id: string, action: BookingAction) => Promise<void>;
}) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between gap-4 p-4">
        <div className="min-w-0">
          <Link href={`/bookings/${b.id}`} className="font-medium hover:underline">
            {b.serviceTitle}
          </Link>
          <p className="text-sm text-muted-foreground">
            {b.seekerName} · {new Date(b.scheduledAt).toLocaleString()}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <BookingStatusBadge status={b.status} />
          {b.status === 'REQUESTED' && (
            <>
              <Button size="sm" onClick={() => onAct(b.id, 'accept')}>
                Accept
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onAct(b.id, 'reject')}
              >
                Reject
              </Button>
            </>
          )}
          {b.status === 'ACCEPTED' && (
            <Button size="sm" onClick={() => onAct(b.id, 'start')}>
              Start
            </Button>
          )}
          {b.status === 'IN_PROGRESS' && (
            <Button size="sm" onClick={() => onAct(b.id, 'complete')}>
              Complete
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
