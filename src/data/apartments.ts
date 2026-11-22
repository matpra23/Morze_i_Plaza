import type { ImageMetadata } from 'astro';
import type { Key } from '../i18n';
import seaHero from '../assets/hero/morze.webp';
import beachHero from '../assets/hero/plaza.webp';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/galeria/*.webp', {
  eager: true,
});

function photo(name: string, room: Key) {
  const file = files[`../assets/galeria/${name}.webp`];
  if (!file) throw new Error(`Brak zdjęcia galerii: ${name}`);
  return { img: file.default, room };
}

export interface Apartment {
  id: 'morze' | 'plaza';
  nameKey: Key;
  navKey: Key;
  factsKey: Key;
  hero: ImageMetadata;
  photos: { img: ImageMetadata; room: Key }[];
}

export const apartments: Apartment[] = [
  {
    id: 'morze',
    nameKey: 'apt.sea.name',
    navKey: 'nav.sea',
    factsKey: 'apt.sea.facts',
    hero: seaHero,
    photos: [
      photo('kuchnia_apM', 'room.kitchen'),
      photo('kuchnia2_apM', 'room.kitchen'),
      photo('duzypokoj_apM', 'room.living'),
      photo('duzypokoj2_apM', 'room.living'),
      photo('lozko_apM', 'room.bedroom'),
      photo('sypialnia_apM', 'room.bedroom'),
      photo('korytarz_apM', 'room.hall'),
      photo('przedsionek_apM', 'room.entrance'),
      photo('taras_apM', 'room.terrace'),
      photo('lazienka_a2_a1', 'room.bathroom'),
    ],
  },
  {
    id: 'plaza',
    nameKey: 'apt.beach.name',
    navKey: 'nav.beach',
    factsKey: 'apt.beach.facts',
    hero: beachHero,
    photos: [
      photo('kuchnia_a2', 'room.kitchen'),
      photo('livingroom2_apP', 'room.living'),
      photo('lozko_apP', 'room.bedroom'),
      photo('sypialnia_apP', 'room.bedroom'),
      photo('tv_apP', 'room.living'),
      photo('livingroom_amP', 'room.living'),
      photo('korytarz_apP', 'room.hall'),
      photo('przedsionek_apP', 'room.entrance'),
      photo('ogrodek_apP', 'room.garden'),
      photo('lazienka_a2_a1', 'room.bathroom'),
    ],
  },
];
