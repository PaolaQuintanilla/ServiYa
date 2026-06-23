import type { Locale } from './config';
import es from '../messages/es.json';
import en from '../messages/en.json';

export * from './config';

/** Message catalogs keyed by locale. `es` is the source-of-truth shape. */
export const messages = { es, en } as const;

/** The catalog shape (derived from the source locale). */
export type Messages = typeof es;

export function getMessages(locale: Locale): Messages {
  return messages[locale];
}
