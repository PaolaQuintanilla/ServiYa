'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { ShieldX } from 'lucide-react';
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
  const t = useTranslations('admin');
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
    return <CenterMessage>{t('gateLoading')}</CenterMessage>;
  }

  if (!session) {
    return <CenterMessage>{t('gateRedirecting')}</CenterMessage>;
  }

  if (role !== 'ADMIN') {
    return (
      <CenterMessage>
        <span className="grid size-14 place-items-center rounded-2xl bg-danger-wash text-destructive">
          <ShieldX className="size-7" aria-hidden />
        </span>
        <span className="text-lg font-bold text-destructive">
          {t('accessDenied')}
        </span>
        <span className="text-sm text-muted-foreground">
          {t('accessDeniedHint')}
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
