/** Supported locales. `es` is the default + source-of-truth locale. */
export const locales = ['es', 'en'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'es';

/** Cookie that persists the user's chosen locale (next-intl default name). */
export const LOCALE_COOKIE = 'NEXT_LOCALE';

/** Human-readable labels for the language switcher. */
export const localeLabels: Record<Locale, string> = {
  es: 'Español',
  en: 'English',
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (locales as readonly string[]).includes(value);
}
