'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { MessageSquare } from 'lucide-react';
import { listBookingMessages } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-keys';
import { PageShell, QueryState, TableShell } from '@/components/page-shell';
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
  const t = useTranslations('admin');
  const params = useParams<{ id: string }>();
  const { data, isPending, isError, error } = useQuery({
    queryKey: queryKeys.bookingMessages(params.id),
    queryFn: () => listBookingMessages(params.id),
  });
  const messages = data ?? [];

  return (
    <PageShell
      title={t('messagesTitle')}
      description={t('messagesDescription')}
      icon={MessageSquare}
      actions={
        <Link
          href="/bookings"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          {t('backToBookings')}
        </Link>
      }
    >
      <QueryState
        isPending={isPending}
        isError={isError}
        error={error}
        isEmpty={messages.length === 0}
        emptyLabel={t('noMessages')}
      />
      {messages.length > 0 && (
        <TableShell>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('colTime')}</TableHead>
                <TableHead>{t('colSender')}</TableHead>
                <TableHead>{t('colMessage')}</TableHead>
                <TableHead>{t('colFlag')}</TableHead>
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
                    {m.redacted && (
                      <Badge variant="destructive">{t('redacted')}</Badge>
                    )}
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
