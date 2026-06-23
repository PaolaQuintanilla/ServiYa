'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { CalendarDays, MessageSquare } from 'lucide-react';
import { listBookings } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-keys';
import { PageShell, QueryState, TableShell } from '@/components/page-shell';
import { BookingStatusBadge } from '@/components/status-badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDateTime, formatMoney } from '@/lib/format';

export default function BookingsPage() {
  const t = useTranslations('admin');
  const { data, isPending, isError, error } = useQuery({
    queryKey: queryKeys.bookings,
    queryFn: listBookings,
  });
  const bookings = data ?? [];

  return (
    <PageShell title={t('bookingsTitle')} description={t('bookingsDescription')} icon={CalendarDays}>
      <QueryState
        isPending={isPending}
        isError={isError}
        error={error}
        isEmpty={bookings.length === 0}
        emptyLabel={t('noBookings')}
      />
      {bookings.length > 0 && (
        <TableShell>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('colService')}</TableHead>
                <TableHead>{t('colProvider')}</TableHead>
                <TableHead>{t('colSeeker')}</TableHead>
                <TableHead>{t('colStatus')}</TableHead>
                <TableHead className="text-right">{t('colAmount')}</TableHead>
                <TableHead>{t('colScheduled')}</TableHead>
                <TableHead className="text-right">{t('colMessages')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bookings.map((b) => (
                <TableRow key={b.id}>
                  <TableCell className="font-medium">{b.serviceTitle}</TableCell>
                  <TableCell>{b.providerDisplayName}</TableCell>
                  <TableCell>{b.seekerName}</TableCell>
                  <TableCell>
                    <BookingStatusBadge status={b.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    {formatMoney(b.quotedAmount, b.currency)}
                  </TableCell>
                  <TableCell>{formatDateTime(b.scheduledAt)}</TableCell>
                  <TableCell className="text-right">
                    <Link
                      href={`/bookings/${b.id}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                    >
                      <MessageSquare className="size-3.5" aria-hidden />
                      {t('view')}
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableShell>
      )}
    </PageShell>
  );
}
