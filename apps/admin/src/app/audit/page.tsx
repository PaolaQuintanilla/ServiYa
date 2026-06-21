'use client';

import { useQuery } from '@tanstack/react-query';
import { listAuditLogs } from '@/lib/api-client';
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

export default function AuditPage() {
  const { data, isPending, isError, error } = useQuery({
    queryKey: queryKeys.auditLogs,
    queryFn: listAuditLogs,
  });
  const logs = data ?? [];

  return (
    <PageShell
      title="Audit log"
      description="The latest 100 privileged actions, newest first."
    >
      <QueryState
        isPending={isPending}
        isError={isError}
        error={error}
        isEmpty={logs.length === 0}
        emptyLabel="No audit entries yet."
      />
      {logs.length > 0 && (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Actor</TableHead>
                <TableHead>Target</TableHead>
                <TableHead>IP</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((a) => (
                <TableRow key={a.id}>
                  <TableCell>{formatDateTime(a.createdAt)}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{a.action}</Badge>
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {a.actorId ?? '—'}
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {a.targetType}:{a.targetId}
                  </TableCell>
                  <TableCell>{a.ip ?? '—'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </PageShell>
  );
}
