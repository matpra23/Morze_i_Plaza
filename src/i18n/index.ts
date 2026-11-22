import pl from './pl';
import en from './en';
import de from './de';

export const langs = ['pl', 'en', 'de'] as const;
export type Lang = (typeof langs)[number];
export type Key = keyof typeof pl;
export type Dict = Record<Key, string>;

export const dicts: Record<Lang, Dict> = { pl, en, de };

/** Zwraca tłumacza dla języka; `{nazwa}` w tekście zastępuje wartością z `vars`. */
export function t(lang: Lang) {
  return (key: Key, vars: Record<string, string | number> = {}) =>
    dicts[lang][key].replace(/\{(\w+)\}/g, (match, name: string) => String(vars[name] ?? match));
}

/** Parametr `[...lang]` z Astro: brak oznacza polski. */
export function toLang(param: string | undefined): Lang {
  return param === 'en' || param === 'de' ? param : 'pl';
}

/** Ścieżka strony w danym języku, np. `localePath('de', 'morze/')` -> `/de/morze/`. */
export function localePath(lang: Lang, page = ''): string {
  return lang === 'pl' ? `/${page}` : `/${lang}/${page}`;
}

/** `getStaticPaths` wspólne dla stron w `src/pages/[...lang]/`. */
export function langPaths() {
  return langs.map((lang) => ({ params: { lang: lang === 'pl' ? undefined : lang } }));
}

/** Strony serwisu (slug bez języka); źródło dla hreflang i sitemap. */
export const pages = ['', 'morze/', 'plaza/', 'opinie/'] as const;
export type Page = (typeof pages)[number];
