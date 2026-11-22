import type { ImageMetadata } from 'astro';
import type { Key } from '../i18n';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/galeria/*.webp', {
  eager: true,
});

function image(name: string) {
  const file = files[`../assets/galeria/${name}.webp`];
  if (!file) throw new Error(`Brak zdjęcia galerii: ${name}`);
  return file.default;
}

function photo(name: string, room: Key) {
  return { img: image(name), room };
}

export interface Apartment {
  id: 'morze' | 'plaza';
  nameKey: Key;
  navKey: Key;
  factsKey: Key;
  /** Tło slajdu i miniatura w menu; `backgroundTel` to ujęcie dla telefonu w pionie. */
  background: ImageMetadata;
  backgroundTel?: ImageMetadata;
  /** Odcień apartamentu (klasy `--sea` i `--beach`) oraz teksty karty na starcie, skrótu i etykiety. */
  tone: 'sea' | 'beach';
  pillKey: Key;
  cardFactsKey: Key;
  shortKey: Key;
  chips: { icon: string; key: Key }[];
  photos: { img: ImageMetadata; room: Key }[];
}

// `hero/morze.webp` i `plaza.webp` mają tylko 1024x680, więc tło slajdu to to samo mieszkanie z galerii.
// Pion z kuchni Plaży to wąski pas szafek, dlatego telefon dostaje salon z lampami.
export const apartments: Apartment[] = [
  {
    id: 'morze',
    nameKey: 'apt.sea.name',
    navKey: 'nav.sea',
    factsKey: 'apt.sea.facts',
    background: image('duzypokoj_apM'),
    tone: 'sea',
    pillKey: 'p.seaPill',
    cardFactsKey: 'p.seaFacts',
    shortKey: 'p.seaShort',
    chips: [
      { icon: 'stairs', key: 'p.floor2' },
      { icon: 'sun', key: 'p.terrace' },
      { icon: 'users', key: 'p.guests4' },
    ],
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
    background: image('kuchnia_a2'),
    tone: 'beach',
    pillKey: 'p.beachPill',
    cardFactsKey: 'p.beachFacts',
    shortKey: 'p.beachShort',
    chips: [
      { icon: 'stairs', key: 'p.ground' },
      { icon: 'sprout', key: 'p.garden' },
      { icon: 'users', key: 'p.guests4' },
    ],
    backgroundTel: image('tv_apP'),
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
