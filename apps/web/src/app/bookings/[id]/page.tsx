'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import {
  actOnBooking,
  getBooking,
  type BookingAction,
} from '@/lib/api-client';
import { useSession } from '@/lib/auth-client';
import { queryKeys } from '@/lib/query-keys';
import { BookingStatusBadge } from '@/components/booking/booking-status-badge';
import { MessageThread } from '@/components/booking/message-thread';
import { ReviewForm } from '@/components/booking/review-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

export default function BookingDetailPage() {
  const params = useParams<{ id: string }>();
  const { data: session } = useSession();
  const qc = useQueryClient();
  const t = useTranslations('bookings');
  const [busy, setBusy] = useState(false);

  const {
    data: booking,
    isPending,
    isError,
  } = useQuery({
    queryKey: queryKeys.bookings.detail(params.id),
    queryFn: () => getBooking(params.id),
    retry: false,
  });

  if (isPending) {
    return (
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12 text-sm text-muted-foreground">
        {t('loading')}
      </main>
    );
  }

  if (isError || !booking) {
    return (
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12">
        <p className="text-sm text-muted-foreground">{t('notFound')}</p>
      </main>
    );
  }

  // Only participants can load a booking; if I'm not the seeker, I'm the provider.
  const isSeeker = session?.user.id === booking.seekerId;

  const act = async (action: BookingAction) => {
    setBusy(true);
    try {
      const updated = await actOnBooking(booking.id, action);
      qc.setQueryData(queryKeys.bookings.detail(booking.id), updated);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">{booking.serviceTitle}</h1>
        <BookingStatusBadge status={booking.status} />
      </div>

      <Card className="mt-6 shadow-soft">
        <CardHeader>
          <CardTitle className="text-base">{t('detailTitle')}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2.5 text-sm">
          <Row label={t('provider')} value={booking.providerDisplayName} />
          <Row label={t('seeker')} value={booking.seekerName} />
          <Row
            label={t('when')}
            value={new Date(booking.scheduledAt).toLocaleString()}
          />
          <Row label={t('address')} value={booking.address} />
          {booking.quotedAmount !== null && (
            <Row
              label={t('quoted')}
              value={`${booking.currency} ${booking.quotedAmount}`}
            />
          )}
          {booking.note && <Row label={t('note')} value={booking.note} />}
        </CardContent>
      </Card>

      <div className="mt-6 flex flex-wrap gap-3">
        {isSeeker &&
          (booking.status === 'REQUESTED' || booking.status === 'ACCEPTED') && (
            <Button variant="outline" disabled={busy} onClick={() => act('cancel')}>
              {t('actionCancel')}
            </Button>
          )}
        {!isSeeker && booking.status === 'REQUESTED' && (
          <>
            <Button disabled={busy} onClick={() => act('accept')}>
              {t('actionAccept')}
            </Button>
            <Button variant="outline" disabled={busy} onClick={() => act('reject')}>
              {t('actionReject')}
            </Button>
          </>
        )}
        {!isSeeker && booking.status === 'ACCEPTED' && (
          <Button disabled={busy} onClick={() => act('start')}>
            {t('actionStart')}
          </Button>
        )}
        {!isSeeker && booking.status === 'IN_PROGRESS' && (
          <Button disabled={busy} onClick={() => act('complete')}>
            {t('actionComplete')}
          </Button>
        )}
      </div>

      {session?.user && (
        <div className="mt-6">
          <MessageThread
            bookingId={booking.id}
            status={booking.status}
            currentUserId={session.user.id}
          />
        </div>
      )}

      {booking.status === 'COMPLETED' && (
        <>
          <Separator className="my-6" />
          <ReviewForm
            bookingId={booking.id}
            revieweeName={
              isSeeker ? booking.providerDisplayName : booking.seekerName
            }
          />
        </>
      )}
    </main>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}
