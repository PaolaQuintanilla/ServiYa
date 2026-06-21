'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { listBookings } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-keys';
import { PageShell, QueryState } from '@/components/page-shell';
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
  const { data, isPending, isError, error } = useQuery({
    queryKey: queryKeys.bookings,
    queryFn: listBookings,
  });
  const bookings = data ?? [];

  return (
    <PageShell title="Bookings" description="The latest 100 bookings.">
      <QueryState
        isPending={isPending}
        isError={isError}
        error={error}
        isEmpty={bookings.length === 0}
        emptyLabel="No bookings yet."
      />
      {bookings.length > 0 && (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Service</TableHead>
                <TableHead>Provider</TableHead>
                <TableHead>Seeker</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Scheduled</TableHead>
                <TableHead className="text-right">Messages</TableHead>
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
                      className="text-sm text-primary hover:underline"
                    >
                      View
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </PageShell>
  );
}
