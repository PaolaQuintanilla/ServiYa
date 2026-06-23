'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { Users } from 'lucide-react';
import { listUsers } from '@/lib/api-client';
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
import { formatDate } from '@/lib/format';

export default function UsersPage() {
  const t = useTranslations('admin');
  const { data, isPending, isError, error } = useQuery({
    queryKey: queryKeys.users,
    queryFn: listUsers,
  });
  const users = data ?? [];

  return (
    <PageShell title={t('usersTitle')} description={t('usersDescription')} icon={Users}>
      <QueryState
        isPending={isPending}
        isError={isError}
        error={error}
        isEmpty={users.length === 0}
        emptyLabel={t('noUsers')}
      />
      {users.length > 0 && (
        <TableShell>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('colEmail')}</TableHead>
                <TableHead>{t('colName')}</TableHead>
                <TableHead>{t('colRole')}</TableHead>
                <TableHead>{t('colOnboarded')}</TableHead>
                <TableHead>{t('col2fa')}</TableHead>
                <TableHead>{t('colJoined')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u) => (
                <TableRow key={u.id}>
                  <TableCell className="font-medium">{u.email}</TableCell>
                  <TableCell>{u.name}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{u.role}</Badge>
                  </TableCell>
                  <TableCell>
                    {u.onboardingComplete ? (
                      <Badge variant="outline">{t('yes')}</Badge>
                    ) : (
                      <span className="text-muted-foreground">{t('no')}</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {u.twoFactorEnabled ? (
                      <Badge variant="outline">{t('on')}</Badge>
                    ) : (
                      <span className="text-muted-foreground">{t('off')}</span>
                    )}
                  </TableCell>
                  <TableCell>{formatDate(u.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableShell>
      )}
    </PageShell>
  );
}
