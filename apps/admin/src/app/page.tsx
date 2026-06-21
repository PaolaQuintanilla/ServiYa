'use client';

import { useQuery } from '@tanstack/react-query';
import { listUsers, listProviders, listBookings } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-keys';
import { PageShell, QueryState } from '@/components/page-shell';
import { BookingStatusBadge } from '@/components/status-badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDateTime } from '@/lib/format';

export default function OverviewPage() {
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
      title="Overview"
      description="Marketplace at a glance (latest 100 rows per table)."
    >
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Users"
          value={users.data?.length}
          loading={users.isPending}
        />
        <StatCard
          label="Providers"
          value={providers.data?.length}
          loading={providers.isPending}
        />
        <StatCard
          label="Bookings"
          value={bookings.data?.length}
          loading={bookings.isPending}
        />
      </div>

      <h2 className="mb-3 text-lg font-medium">Recent bookings</h2>
      <QueryState
        isPending={bookings.isPending}
        isError={bookings.isError}
        error={bookings.error}
        isEmpty={recent.length === 0}
        emptyLabel="No bookings yet."
      />
      {recent.length > 0 && (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Service</TableHead>
                <TableHead>Provider</TableHead>
                <TableHead>Seeker</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Scheduled</TableHead>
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
                  <TableCell>{formatDateTime(b.scheduledAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </PageShell>
  );
}

function StatCard({
  label,
  value,
  loading,
}: {
  label: string;
  value?: number;
  loading: boolean;
}) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-3xl">
          {loading ? '—' : (value ?? 0)}
        </CardTitle>
      </CardHeader>
      <CardContent />
    </Card>
  );
}
