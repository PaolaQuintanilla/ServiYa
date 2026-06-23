'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import {
  LayoutDashboard,
  Users,
  Briefcase,
  CalendarDays,
  ScrollText,
  LogOut,
  Menu,
  X,
  type LucideIcon,
} from 'lucide-react';
import { signOut, useSession } from '@/lib/auth-client';
import { cn } from '@/lib/utils';
import { LanguageSwitcher } from './language-switcher';

const NAV: { href: string; key: string; icon: LucideIcon }[] = [
  { href: '/', key: 'navOverview', icon: LayoutDashboard },
  { href: '/users', key: 'navUsers', icon: Users },
  { href: '/providers', key: 'navProviders', icon: Briefcase },
  { href: '/bookings', key: 'navBookings', icon: CalendarDays },
  { href: '/audit', key: 'navAudit', icon: ScrollText },
];

export function AdminHeader() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const t = useTranslations('admin');
  const [open, setOpen] = useState(false);
  const role = (session?.user as { role?: string } | undefined)?.role;

  // Hidden on the sign-in route and for non-admins (gate shows access-denied).
  if (pathname === '/sign-in' || role !== 'ADMIN') return null;

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  const navLink = (item: (typeof NAV)[number], onClick?: () => void) => {
    const active = isActive(item.href);
    const Icon = item.icon;
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onClick}
        className={cn(
          'flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-semibold transition-colors',
          active
            ? 'bg-secondary text-secondary-foreground'
            : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
        )}
      >
        <Icon className="size-4" aria-hidden />
        {t(item.key)}
      </Link>
    );
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-card/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-4 px-4">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <span className="grid size-8 place-items-center rounded-xl bg-grad-violet text-base text-white shadow-soft">
            ◈
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight">
            {t('headerTitle')}
          </span>
        </Link>

        <nav className="ml-2 hidden items-center gap-1 md:flex">
          {NAV.map((item) => navLink(item))}
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <span className="hidden text-sm text-muted-foreground lg:inline">
            {session?.user?.email}
          </span>
          <LanguageSwitcher />
          <button
            type="button"
            onClick={() =>
              void signOut().then(() => window.location.assign('/sign-in'))
            }
            aria-label={t('signOut')}
            className="hidden items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-semibold transition-colors hover:bg-secondary sm:flex"
          >
            <LogOut className="size-4" aria-hidden />
            <span className="hidden md:inline">{t('signOut')}</span>
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
            aria-expanded={open}
            className="grid size-9 place-items-center rounded-full border md:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="flex flex-col gap-1 border-t border-border/70 px-4 py-3 md:hidden">
          {NAV.map((item) => navLink(item, () => setOpen(false)))}
          <button
            type="button"
            onClick={() =>
              void signOut().then(() => window.location.assign('/sign-in'))
            }
            className="flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            <LogOut className="size-4" aria-hidden />
            {t('signOut')}
          </button>
        </nav>
      )}
    </header>
  );
}
