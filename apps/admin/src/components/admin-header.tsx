'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from '@/lib/auth-client';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/', label: 'Overview' },
  { href: '/users', label: 'Users' },
  { href: '/providers', label: 'Providers' },
  { href: '/bookings', label: 'Bookings' },
  { href: '/audit', label: 'Audit' },
];

export function AdminHeader() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const role = (session?.user as { role?: string } | undefined)?.role;

  // Hidden on the sign-in route and for non-admins (gate shows access-denied).
  if (pathname === '/sign-in' || role !== 'ADMIN') return null;

  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <div className="flex items-center gap-6">
          <span className="font-semibold">A la orden · Admin</span>
          <nav className="flex items-center gap-1">
            {NAV.map((item) => {
              const active =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'rounded-md px-3 py-1.5 text-sm transition-colors',
                    active
                      ? 'bg-secondary text-secondary-foreground'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <span className="hidden sm:inline">{session?.user?.email}</span>
          <button
            type="button"
            onClick={() =>
              void signOut().then(() => window.location.assign('/sign-in'))
            }
            className="rounded-md border px-3 py-1.5 text-foreground transition-colors hover:bg-secondary"
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
