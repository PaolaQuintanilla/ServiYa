'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { CalendarDays, ChevronRight, CalendarPlus } from 'lucide-react';
import { listMyBookings } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-keys';
import { BookingStatusBadge } from '@/components/booking/booking-status-badge';
import { Card, CardContent } from '@/components/ui/card';
import { buttonVariants } from '@/components/ui/button';

export default function MyBookingsPage() {
  const t = useTranslations('bookings');
  const tc = useTranslations('common');
  const { data: bookings, isPending } = useQuery({
    queryKey: queryKeys.bookings.mine,
    queryFn: listMyBookings,
  });

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10 sm:py-12">
      <div className="mb-6 flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-secondary text-secondary-foreground">
          <CalendarDays className="size-5" aria-hidden />
        </span>
        <h1 className="text-2xl font-bold">{t('title')}</h1>
      </div>

      {isPending ? (
        <p className="text-sm text-muted-foreground">{tc('loading')}</p>
      ) : !bookings || bookings.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed px-4 py-14 text-center">
          <span className="grid size-12 place-items-center rounded-2xl bg-secondary text-secondary-foreground">
            <CalendarPlus className="size-6" aria-hidden />
          </span>
          <p className="max-w-xs text-sm text-muted-foreground">{t('empty')}</p>
          <Link href="/providers" className={buttonVariants({ size: 'sm' })}>
            {t('browse')}
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {bookings.map((b) => (
            <Link key={b.id} href={`/bookings/${b.id}`} className="group">
              <Card className="shadow-soft transition-all group-hover:-translate-y-0.5 group-hover:border-primary/40">
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{b.serviceTitle}</p>
                    <p className="truncate text-sm text-muted-foreground">
                      {b.providerDisplayName} ·{' '}
                      {new Date(b.scheduledAt).toLocaleString()}
                    </p>
                  </div>
                  <BookingStatusBadge status={b.status} />
                  <ChevronRight
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
