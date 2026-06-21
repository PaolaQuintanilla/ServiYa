'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useSession } from '@/lib/auth-client';

/**
 * Whole-app role gate. The proxy already ensured a session cookie exists; here
 * we confirm the live session resolves to an ADMIN. Non-admins never see admin
 * data — they get an access-denied screen instead.
 */
export function AdminGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isSignIn = pathname === '/sign-in';
  const { data: session, isPending } = useSession();
  const role = (session?.user as { role?: string } | undefined)?.role;

  useEffect(() => {
    if (!isSignIn && !isPending && !session) {
      window.location.assign('/sign-in');
    }
  }, [isSignIn, isPending, session]);

  // The sign-in page is public — render it without the role gate.
  if (isSignIn) {
    return <>{children}</>;
  }

  if (isPending) {
    return <CenterMessage>Loading…</CenterMessage>;
  }

  if (!session) {
    return <CenterMessage>Redirecting to sign in…</CenterMessage>;
  }

  if (role !== 'ADMIN') {
    return (
      <CenterMessage>
        <span className="text-lg font-semibold text-destructive">
          Access denied
        </span>
        <span className="text-sm text-muted-foreground">
          This panel is restricted to administrators.
        </span>
      </CenterMessage>
    );
  }

  return <>{children}</>;
}

function CenterMessage({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 px-4 py-24 text-center">
      {children}
    </div>
  );
}
