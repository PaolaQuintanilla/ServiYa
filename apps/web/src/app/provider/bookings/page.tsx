'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { Inbox } from 'lucide-react';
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
  const t = useTranslations('provider');
  const tb = useTranslations('bookings');
  const tc = useTranslations('common');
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
        {tc('loading')}
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10 sm:py-12">
      <div className="mb-6 flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-secondary text-secondary-foreground">
          <Inbox className="size-5" aria-hidden />
        </span>
        <h1 className="text-2xl font-bold">{t('incomingTitle')}</h1>
      </div>
      <div className="flex flex-col gap-3">
        {!bookings || bookings.length === 0 ? (
          <p className="rounded-2xl border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
            {t('noRequests')}
          </p>
        ) : (
          bookings.map((b) => <Row key={b.id} booking={b} onAct={act} tb={tb} />)
        )}
      </div>
    </main>
  );
}

function Row({
  booking: b,
  onAct,
  tb,
}: {
  booking: Booking;
  onAct: (id: string, action: BookingAction) => Promise<void>;
  tb: (key: string) => string;
}) {
  return (
    <Card className="shadow-soft">
      <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="min-w-0 flex-1">
          <Link href={`/bookings/${b.id}`} className="font-semibold hover:underline">
            {b.serviceTitle}
          </Link>
          <p className="text-sm text-muted-foreground">
            {b.seekerName} · {new Date(b.scheduledAt).toLocaleString()}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <BookingStatusBadge status={b.status} />
          {b.status === 'REQUESTED' && (
            <>
              <Button size="sm" onClick={() => onAct(b.id, 'accept')}>
                {tb('actionAccept')}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onAct(b.id, 'reject')}
              >
                {tb('actionReject')}
              </Button>
            </>
          )}
          {b.status === 'ACCEPTED' && (
            <Button size="sm" onClick={() => onAct(b.id, 'start')}>
              {tb('actionStart')}
            </Button>
          )}
          {b.status === 'IN_PROGRESS' && (
            <Button size="sm" onClick={() => onAct(b.id, 'complete')}>
              {tb('actionComplete')}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
