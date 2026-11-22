import { describe, expect, it } from 'vitest';
import { clientStrings, dicts, langs, localePath, t } from './index';

describe('słowniki', () => {
  it('każdy język ma komplet niepustych kluczy z pl', () => {
    const keys = Object.keys(dicts.pl);
    for (const lang of langs) {
      expect(Object.keys(dicts[lang]).sort()).toEqual([...keys].sort());
      for (const key of keys)
        expect(dicts[lang][key as keyof typeof dicts.pl], `${lang}:${key}`).not.toBe('');
    }
  });

  it('podstawia zmienne', () => {
    expect(t('pl')('mail.subject', { apt: 'Morze' })).toBe('Zapytanie o rezerwację: Morze');
  });
});

describe('localePath', () => {
  it('pl bez prefiksu, reszta z prefiksem', () => {
    expect(localePath('pl')).toBe('/');
    expect(localePath('pl', 'morze/')).toBe('/morze/');
    expect(localePath('de', 'plaza/')).toBe('/de/plaza/');
    expect(localePath('en')).toBe('/en/');
  });
});

describe('clientStrings', () => {
  it('te same klucze we wszystkich językach, wartości ze słownika', () => {
    const keys = Object.keys(clientStrings('pl')).sort();
    for (const lang of langs) {
      const strings = clientStrings(lang);
      expect(Object.keys(strings).sort()).toEqual(keys);
      for (const [key, value] of Object.entries(strings))
        expect(value, `${lang}:${key}`).toBe(dicts[lang][key as keyof typeof dicts.pl]);
    }
  });

  it('zawiera teksty skryptów i testu e2e, pomija teksty tylko serwerowe', () => {
    const strings = clientStrings('pl');
    const inClient = [
      'p.busy',
      'p.photosOf',
      'f.apt',
      'mail.body',
      'mail.subject',
      'reviews.label.good',
      'nav.about',
      'p.navigate',
    ];
    for (const key of inClient) expect(strings, key).toHaveProperty([key]);
    for (const key of ['about.intro', 'meta.description', 'p.heroTitle', 'p.mapHint'])
      expect(strings, key).not.toHaveProperty([key]);
  });
});
