'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { listBookingMessages } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-keys';
import { PageShell, QueryState } from '@/components/page-shell';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDateTime } from '@/lib/format';

export default function BookingMessagesPage() {
  const params = useParams<{ id: string }>();
  const { data, isPending, isError, error } = useQuery({
    queryKey: queryKeys.bookingMessages(params.id),
    queryFn: () => listBookingMessages(params.id),
  });
  const messages = data ?? [];

  return (
    <PageShell
      title="Booking messages"
      description="Read-only thread for moderation."
      actions={
        <Link
          href="/bookings"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← Back to bookings
        </Link>
      }
    >
      <QueryState
        isPending={isPending}
        isError={isError}
        error={error}
        isEmpty={messages.length === 0}
        emptyLabel="No messages on this booking."
      />
      {messages.length > 0 && (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>Sender</TableHead>
                <TableHead>Message</TableHead>
                <TableHead>Flag</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {messages.map((m) => (
                <TableRow key={m.id}>
                  <TableCell className="whitespace-nowrap">
                    {formatDateTime(m.createdAt)}
                  </TableCell>
                  <TableCell>{m.senderName}</TableCell>
                  <TableCell className="whitespace-pre-wrap">{m.body}</TableCell>
                  <TableCell>
                    {m.redacted && <Badge variant="destructive">redacted</Badge>}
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
