import { describe, expect, it } from 'vitest';
import { dicts, langs, localePath, t } from './index';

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
