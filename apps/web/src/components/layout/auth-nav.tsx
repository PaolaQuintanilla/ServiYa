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
        className={buttonVariants({ variant: 'default', size: 'sm' })}
      >
        Iniciar sesión
      </Link>
    );
  }

  return (
    <nav className="flex items-center gap-4 text-sm font-semibold text-muted-foreground">
      <Link href="/bookings" className="transition-colors hover:text-foreground">
        Reservas
      </Link>
      <Link href="/account" className="transition-colors hover:text-foreground">
        Mi cuenta
      </Link>
      <button
        type="button"
        onClick={async () => {
          await signOut();
          window.location.assign('/');
        }}
        className="transition-colors hover:text-foreground"
      >
        Salir
      </button>
    </nav>
  );
}
