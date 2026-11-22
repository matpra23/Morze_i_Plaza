import { contact } from '../data/contact';
import type { Apartment } from '../lib/route';
import type { ClientKey } from '../i18n';
import { $ } from './dom';

interface Photo {
  src: string;
  big: string;
  width: number;
  height: number;
  room: string;
}

/** Nazwa, skrót (tekst przycisków) i zdjęcia apartamentu w języku strony. */
export interface ApartmentData {
  name: string;
  short: string;
  photos: Photo[];
}

const strings: Record<string, string> = JSON.parse($('#i18n').textContent);
const contactVars: Record<string, string> = {
  email: contact.email,
  phone: contact.phone,
  phoneHref: contact.phoneHref,
};

export const lang = document.documentElement.lang;
export const apartments: Record<Apartment, ApartmentData> = JSON.parse(
  $('#apartments-data').textContent,
);

/** Tekst ze słownika strony; `{nazwa}` zastępuje wartością z `vars` albo z danych kontaktowych. */
export function t(key: ClientKey, vars: Record<string, string | number> = {}): string {
  return (strings[key] ?? key).replace(/\{(\w+)\}/g, (match, name: string) =>
    String(vars[name] ?? contactVars[name] ?? match),
  );
}
