'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Menu, X, Search, Compass } from 'lucide-react';

/** Mobile-only nav drawer (the desktop nav is hidden < md). */
export function MobileMenu() {
  const t = useTranslations('nav');
  const [open, setOpen] = useState(false);

  const links = [
    { href: '/', label: t('searchPros'), icon: Search },
    { href: '/providers', label: t('browse'), icon: Compass },
  ];

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Menu"
        aria-expanded={open}
        className="grid size-9 place-items-center rounded-full border border-border bg-card"
      >
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>

      {open && (
        <div className="absolute inset-x-0 top-16 z-40 border-b border-border/70 bg-background/95 backdrop-blur-xl">
          <nav className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                <l.icon className="size-4" aria-hidden />
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </div>
  );
}
