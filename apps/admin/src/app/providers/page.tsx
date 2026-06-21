'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { listProviders, setProviderAvailability } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-keys';
import { PageShell, QueryState } from '@/components/page-shell';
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
    <PageShell
      title="Providers"
      description="Provider profiles. Toggle availability to take a provider off the marketplace."
    >
      <QueryState
        isPending={isPending}
        isError={isError}
        error={error}
        isEmpty={providers.length === 0}
        emptyLabel="No providers yet."
      />
      {providers.length > 0 && (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Provider</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead className="text-right">Rating</TableHead>
                <TableHead className="text-right">Jobs</TableHead>
                <TableHead>Available</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="text-right">Action</TableHead>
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
                      {p.avgRating.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right">{p.totalJobs}</TableCell>
                    <TableCell>
                      {p.isAvailable ? (
                        <Badge variant="default">Available</Badge>
                      ) : (
                        <Badge variant="destructive">Hidden</Badge>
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
                          ? 'Saving…'
                          : p.isAvailable
                            ? 'Hide'
                            : 'Make available'}
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
      {toggle.isError && (
        <p className="mt-3 text-sm text-destructive">
          {toggle.error instanceof Error
            ? toggle.error.message
            : 'Failed to update availability.'}
        </p>
      )}
    </PageShell>
  );
}
