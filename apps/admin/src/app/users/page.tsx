'use client';

import { useQuery } from '@tanstack/react-query';
import { listUsers } from '@/lib/api-client';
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
import { formatDate } from '@/lib/format';

export default function UsersPage() {
  const { data, isPending, isError, error } = useQuery({
    queryKey: queryKeys.users,
    queryFn: listUsers,
  });
  const users = data ?? [];

  return (
    <PageShell title="Users" description="The latest 100 registered users.">
      <QueryState
        isPending={isPending}
        isError={isError}
        error={error}
        isEmpty={users.length === 0}
        emptyLabel="No users yet."
      />
      {users.length > 0 && (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Onboarded</TableHead>
                <TableHead>2FA</TableHead>
                <TableHead>Joined</TableHead>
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
                      <Badge variant="outline">Yes</Badge>
                    ) : (
                      <span className="text-muted-foreground">No</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {u.twoFactorEnabled ? (
                      <Badge variant="outline">On</Badge>
                    ) : (
                      <span className="text-muted-foreground">Off</span>
                    )}
                  </TableCell>
                  <TableCell>{formatDate(u.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </PageShell>
  );
}
