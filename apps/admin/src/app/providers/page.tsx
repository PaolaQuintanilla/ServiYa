'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { Briefcase, Star } from 'lucide-react';
import { listProviders, setProviderAvailability } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-keys';
import { PageShell, QueryState, TableShell } from '@/components/page-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDate } from '@/lib/format';

export default function ProvidersPage() {
  const t = useTranslations('admin');
  const queryClient = useQueryClient();
  const { data, isPending, isError, error } = useQuery({
    queryKey: queryKeys.providers,
    queryFn: listProviders,
  });

  const toggle = useMutation({
    mutationFn: ({ id, isAvailable }: { id: string; isAvailable: boolean }) =>
      setProviderAvailability(id, isAvailable),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.providers });
    },
  });

  const providers = data ?? [];

  return (
    <PageShell title={t('providersTitle')} description={t('providersDescription')} icon={Briefcase}>
      <QueryState
        isPending={isPending}
        isError={isError}
        error={error}
        isEmpty={providers.length === 0}
        emptyLabel={t('noProviders')}
      />
      {providers.length > 0 && (
        <TableShell>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('colProvider')}</TableHead>
                <TableHead>{t('colOwner')}</TableHead>
                <TableHead className="text-right">{t('colRating')}</TableHead>
                <TableHead className="text-right">{t('colJobs')}</TableHead>
                <TableHead>{t('colAvailable')}</TableHead>
                <TableHead>{t('colJoined')}</TableHead>
                <TableHead className="text-right">{t('colAction')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {providers.map((p) => {
                const pending =
                  toggle.isPending && toggle.variables?.id === p.id;
                return (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">
                      {p.displayName}
                    </TableCell>
                    <TableCell>{p.ownerEmail}</TableCell>
                    <TableCell className="text-right">
                      <span className="inline-flex items-center gap-1 font-medium">
                        <Star className="size-3.5 fill-amber text-amber" aria-hidden />
                        {p.avgRating.toFixed(2)}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">{p.totalJobs}</TableCell>
                    <TableCell>
                      {p.isAvailable ? (
                        <Badge className="border-transparent bg-success-wash text-success">
                          {t('available')}
                        </Badge>
                      ) : (
                        <Badge variant="destructive">{t('hidden')}</Badge>
                      )}
                    </TableCell>
                    <TableCell>{formatDate(p.createdAt)}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={pending}
                        onClick={() =>
                          toggle.mutate({
                            id: p.id,
                            isAvailable: !p.isAvailable,
                          })
                        }
                      >
                        {pending
                          ? t('saving')
                          : p.isAvailable
                            ? t('hide')
                            : t('makeAvailable')}
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableShell>
      )}
      {toggle.isError && (
        <p className="mt-3 text-sm text-destructive">
          {toggle.error instanceof Error
            ? toggle.error.message
            : t('availabilityError')}
        </p>
      )}
    </PageShell>
  );
}
