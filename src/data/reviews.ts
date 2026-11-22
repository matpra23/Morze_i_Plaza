import data from '../../opinie/opinie.json';
import type { Lang } from '../i18n';

export const reviews = data.reviews;
export const rating = data.rating;

/** Ocena z kropką po angielsku, z przecinkiem w pozostałych językach. */
export function formatScore(lang: Lang, value: string | number): string {
  return lang === 'en' ? String(value) : String(value).replace('.', ',');
}
