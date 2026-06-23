'use client';

import { useLocale } from 'next-intl';
import { useRouter } from 'next/navigation';
import { locales, LOCALE_COOKIE, type Locale } from '@a-la-orden/i18n';
import { cn } from '@/lib/utils';

function persistLocale(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
}

/** Compact ES/EN toggle. Persists the choice in a cookie and refreshes. */
export function LanguageSwitcher() {
  const active = useLocale();
  const router = useRouter();

  const choose = (locale: Locale) => {
    if (locale === active) return;
    persistLocale(locale);
    router.refresh();
  };

  return (
    <div className="flex items-center gap-0.5 rounded-full border border-border bg-card p-0.5 text-xs font-semibold">
      {locales.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => choose(l)}
          aria-pressed={l === active}
          className={cn(
            'rounded-full px-2 py-1 uppercase transition-colors',
            l === active
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
