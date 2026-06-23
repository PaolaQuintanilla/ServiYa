'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import {
  LayoutDashboard,
  Users,
  Briefcase,
  CalendarDays,
  type LucideIcon,
} from 'lucide-react';
import { listUsers, listProviders, listBookings } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-keys';
import { PageShell, QueryState, TableShell } from '@/components/page-shell';
import { BookingStatusBadge } from '@/components/status-badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { formatDateTime } from '@/lib/format';

export default function OverviewPage() {
  const t = useTranslations('admin');
  const users = useQuery({ queryKey: queryKeys.users, queryFn: listUsers });
  const providers = useQuery({
    queryKey: queryKeys.providers,
    queryFn: listProviders,
  });
  const bookings = useQuery({
    queryKey: queryKeys.bookings,
    queryFn: listBookings,
  });

  const recent = bookings.data?.slice(0, 8) ?? [];

  return (
    <PageShell
      title={t('overviewTitle')}
      description={t('overviewDescription')}
      icon={LayoutDashboard}
    >
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <StatCard
          label={t('statUsers')}
          value={users.data?.length}
          loading={users.isPending}
          icon={Users}
          tone="violet"
        />
        <StatCard
          label={t('statProviders')}
          value={providers.data?.length}
          loading={providers.isPending}
          icon={Briefcase}
          tone="aqua"
        />
        <StatCard
          label={t('statBookings')}
          value={bookings.data?.length}
          loading={bookings.isPending}
          icon={CalendarDays}
          tone="mint"
        />
      </div>

      <h2 className="mb-3 text-lg font-bold">{t('recentBookings')}</h2>
      <QueryState
        isPending={bookings.isPending}
        isError={bookings.isError}
        error={bookings.error}
        isEmpty={recent.length === 0}
        emptyLabel={t('noBookings')}
      />
      {recent.length > 0 && (
        <TableShell>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('colService')}</TableHead>
                <TableHead>{t('colProvider')}</TableHead>
                <TableHead>{t('colSeeker')}</TableHead>
                <TableHead>{t('colStatus')}</TableHead>
                <TableHead>{t('colScheduled')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recent.map((b) => (
                <TableRow key={b.id}>
                  <TableCell className="font-medium">{b.serviceTitle}</TableCell>
                  <TableCell>{b.providerDisplayName}</TableCell>
                  <TableCell>{b.seekerName}</TableCell>
                  <TableCell>
                    <BookingStatusBadge status={b.status} />
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    {formatDateTime(b.scheduledAt)}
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

const TONES: Record<string, string> = {
  violet: 'bg-secondary text-secondary-foreground',
  aqua: 'bg-aqua-wash text-aqua',
  mint: 'bg-mint-wash text-mint',
};

function StatCard({
  label,
  value,
  loading,
  icon: Icon,
  tone,
}: {
  label: string;
  value?: number;
  loading: boolean;
  icon: LucideIcon;
  tone: keyof typeof TONES;
}) {
  return (
    <Card className="shadow-soft">
      <CardContent className="flex items-center gap-4 py-5">
        <span className={cn('grid size-12 place-items-center rounded-2xl', TONES[tone])}>
          <Icon className="size-6" aria-hidden />
        </span>
        <div>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="font-display text-3xl font-bold">
            {loading ? '—' : (value ?? 0)}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
