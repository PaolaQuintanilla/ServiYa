'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Pencil, Wrench, Inbox } from 'lucide-react';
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
  const t = useTranslations('account');
  const tc = useTranslations('common');
  const user = data?.user as AppUser | undefined;

  useEffect(() => {
    if (!isPending && user && !user.onboardedAt) {
      router.replace('/auth/role-select');
    }
  }, [isPending, user, router]);

  if (isPending) {
    return (
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12 text-sm text-muted-foreground">
        {tc('loading')}
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12">
        <p className="text-sm text-muted-foreground">{t('notSignedIn')}</p>
      </main>
    );
  }

  const initials = user.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10 sm:py-12">
      <div className="mb-6 flex items-center gap-4">
        <span className="grid size-14 place-items-center rounded-2xl bg-grad-violet font-display text-lg font-bold text-white shadow-soft">
          {initials}
        </span>
        <div>
          <h1 className="text-2xl font-bold">{user.name}</h1>
          <p className="text-sm text-muted-foreground">{user.email}</p>
        </div>
      </div>

      <Card className="shadow-soft">
        <CardHeader>
          <CardTitle className="text-base">{t('profile')}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 text-sm">
          <Row label={t('name')} value={user.name} />
          <Row label={t('email')} value={user.email} />
          <Row
            label={t('role')}
            value={<Badge variant="secondary">{user.role}</Badge>}
          />
          <Row
            label={t('onboarding')}
            value={
              <Badge
                className={
                  user.onboardedAt
                    ? 'border-transparent bg-success-wash text-success'
                    : ''
                }
                variant={user.onboardedAt ? 'default' : 'outline'}
              >
                {user.onboardedAt ? t('complete') : t('pending')}
              </Badge>
            }
          />
        </CardContent>
      </Card>

      {(user.role === 'PROVIDER' || user.role === 'BOTH') && (
        <Card className="mt-4 shadow-soft">
          <CardHeader>
            <CardTitle className="text-base">{t('providerSection')}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Link
              href="/provider/profile"
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              <Pencil className="size-4" aria-hidden />
              {t('editProfile')}
            </Link>
            <Link
              href="/provider/services"
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              <Wrench className="size-4" aria-hidden />
              {t('manageServices')}
            </Link>
            <Link
              href="/provider/bookings"
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              <Inbox className="size-4" aria-hidden />
              {t('incomingBookings')}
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
