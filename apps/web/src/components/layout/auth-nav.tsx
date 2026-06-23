'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { signOut, useSession } from '@/lib/auth-client';
import { buttonVariants } from '@/components/ui/button';

/** Auth-aware corner of the header (client island). */
export function AuthNav() {
  const { data, isPending } = useSession();
  const t = useTranslations();

  // Avoid a sign-in/account flash before the session resolves.
  if (isPending) return <span className="size-7" />;

  if (!data?.user) {
    return (
      <Link
        href="/sign-in"
        className={buttonVariants({ variant: 'default', size: 'sm' })}
      >
        {t('common.signIn')}
      </Link>
    );
  }

  return (
    <nav className="flex items-center gap-4 text-sm font-semibold text-muted-foreground">
      <Link href="/bookings" className="transition-colors hover:text-foreground">
        {t('nav.bookings')}
      </Link>
      <Link href="/account" className="transition-colors hover:text-foreground">
        {t('nav.account')}
      </Link>
      <button
        type="button"
        onClick={async () => {
          await signOut();
          window.location.assign('/');
        }}
        className="transition-colors hover:text-foreground"
      >
        {t('common.signOut')}
      </button>
    </nav>
  );
}
