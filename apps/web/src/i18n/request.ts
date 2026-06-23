import { getRequestConfig } from 'next-intl/server';
import { cookies } from 'next/headers';
import { defaultLocale, isLocale, messages, LOCALE_COOKIE } from '@a-la-orden/i18n';

// No URL-based routing: the active locale comes from the NEXT_LOCALE cookie
// (set by the language switcher), falling back to the default (es).
export default getRequestConfig(async () => {
  const store = await cookies();
  const cookieLocale = store.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(cookieLocale) ? cookieLocale : defaultLocale;
  return { locale, messages: messages[locale] };
});
