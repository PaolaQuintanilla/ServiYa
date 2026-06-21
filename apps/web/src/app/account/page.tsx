'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from '@/lib/auth-client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { TwoFactor } from '@/components/account/two-factor';

// Session user carries our additionalFields (role/onboardedAt); the client type
// doesn't infer them, so narrow here.
type AppUser = {
  id: string;
  email: string;
  name: string;
  role: string;
  onboardedAt: string | null;
};

export default function AccountPage() {
  const { data, isPending } = useSession();
  const router = useRouter();
  const user = data?.user as AppUser | undefined;

  useEffect(() => {
    if (!isPending && user && !user.onboardedAt) {
      router.replace('/auth/role-select');
    }
  }, [isPending, user, router]);

  if (isPending) {
    return (
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12 text-sm text-muted-foreground">
        Loading…
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12">
        <p className="text-sm text-muted-foreground">You are not signed in.</p>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12">
      <h1 className="text-2xl font-semibold">Your account</h1>
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-base">Profile</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 text-sm">
          <Row label="Name" value={user.name} />
          <Row label="Email" value={user.email} />
          <Row
            label="Role"
            value={<Badge variant="secondary">{user.role}</Badge>}
          />
          <Row
            label="Onboarding"
            value={
              <Badge variant={user.onboardedAt ? 'secondary' : 'outline'}>
                {user.onboardedAt ? 'Complete' : 'Pending'}
              </Badge>
            }
          />
        </CardContent>
      </Card>

      {(user.role === 'PROVIDER' || user.role === 'BOTH') && (
        <Card className="mt-4">
          <CardHeader>
            <CardTitle className="text-base">Provider</CardTitle>
          </CardHeader>
          <CardContent className="flex gap-3">
            <Link
              href="/provider/profile"
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              Edit profile
            </Link>
            <Link
              href="/provider/services"
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              Manage services
            </Link>
            <Link
              href="/provider/bookings"
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              Incoming bookings
            </Link>
          </CardContent>
        </Card>
      )}

      <TwoFactor />
    </main>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
