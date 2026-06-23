'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { ScrollText } from 'lucide-react';
import { listAuditLogs } from '@/lib/api-client';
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

export default function AuditPage() {
  const t = useTranslations('admin');
  const { data, isPending, isError, error } = useQuery({
    queryKey: queryKeys.auditLogs,
    queryFn: listAuditLogs,
  });
  const logs = data ?? [];

  return (
    <PageShell title={t('auditTitle')} description={t('auditDescription')} icon={ScrollText}>
      <QueryState
        isPending={isPending}
        isError={isError}
        error={error}
        isEmpty={logs.length === 0}
        emptyLabel={t('noAudit')}
      />
      {logs.length > 0 && (
        <TableShell>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('colTime')}</TableHead>
                <TableHead>{t('colAction')}</TableHead>
                <TableHead>{t('colActor')}</TableHead>
                <TableHead>{t('colTarget')}</TableHead>
                <TableHead>{t('colIp')}</TableHead>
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
        </TableShell>
      )}
    </PageShell>
  );
}
