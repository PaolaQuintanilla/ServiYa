'use client';

import Link from 'next/link';
import { signOut, useSession } from '@/lib/auth-client';
import { buttonVariants } from '@/components/ui/button';

/** Auth-aware corner of the header (client island). */
export function AuthNav() {
  const { data, isPending } = useSession();

  // Avoid a sign-in/account flash before the session resolves.
  if (isPending) return <span className="size-7" />;

  if (!data?.user) {
    return (
      <Link
        href="/sign-in"
        className={buttonVariants({ variant: 'outline', size: 'sm' })}
      >
        Sign in
      </Link>
    );
  }

  return (
    <>
      <Link href="/bookings" className="transition-colors hover:text-foreground">
        Bookings
      </Link>
      <Link href="/account" className="transition-colors hover:text-foreground">
        Account
      </Link>
      <button
        type="button"
        onClick={async () => {
          await signOut();
          window.location.assign('/');
        }}
        className="transition-colors hover:text-foreground"
      >
        Sign out
      </button>
    </>
  );
}
