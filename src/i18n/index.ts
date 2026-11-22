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

/** Klucze, które czytają skrypty strony i test e2e; reszta słownika zostaje na serwerze. */
const clientKeys = [
  'brand',
  'meta.title.home',
  'nav.about',
  'nav.location',
  'home.start',
  'booking.modal.title',
  'mail.subject',
  'mail.body',
  'mail.noMessage',
  'reviews.label.exceptional',
  'reviews.label.superb',
  'reviews.label.fabulous',
  'reviews.label.veryGood',
  'reviews.label.good',
  'f.apt',
  'f.in',
  'f.out',
  'f.name',
  'f.email',
  'f.emailBad',
  'f.phone',
  'f.phoneBad',
  'p.map',
  'p.navigate',
  'p.bookApt',
  'p.busy',
  'p.datesOrder',
  'p.datesPast',
  'p.doneTitle',
  'p.enlarge',
  'p.fixDates',
  'p.need',
  'p.nextSlide',
  'p.otherPhotos',
  'p.photoCount',
  'p.photosOf',
  'p.prevSlide',
  'p.reviewsTitle',
  'p.zoomIn',
  'p.zoomOut',
] as const satisfies readonly Key[];

export type ClientKey = (typeof clientKeys)[number];

/** Podzbiór słownika wstawiany do strony dla skryptów (`#i18n`). */
export function clientStrings(lang: Lang): Record<ClientKey, string> {
  return Object.fromEntries(clientKeys.map((key) => [key, dicts[lang][key]])) as Record<
    (typeof clientKeys)[number],
    string
  >;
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
