import { describe, expect, it } from 'vitest';
import { apartmentOf, neighbour, parentOf, parseHash, tabKeys, viewOf } from './route';

describe('parseHash', () => {
  it('pusty hash to start, znane adresy zwraca bez zmian', () => {
    expect(parseHash('')).toBe('start');
    expect(parseHash('#')).toBe('start');
    for (const id of ['start', 'morze', 'plaza', 'opinie', 'galeria-morze', 'galeria-plaza'])
      expect(parseHash(`#${id}`)).toBe(id);
  });

  it('nieznany adres to null', () => {
    expect(parseHash('#nie-ma')).toBeNull();
    expect(parseHash('#galeria-')).toBeNull();
  });
});

describe('viewOf i parentOf', () => {
  it('slajdy w widoku stage, galerie i opinie we własnych', () => {
    expect(viewOf('start')).toBe('stage');
    expect(viewOf('plaza')).toBe('stage');
    expect(viewOf('galeria-morze')).toBe('galeria');
    expect(viewOf('opinie')).toBe('opinie');
  });

  it('Wróć prowadzi do rodzica', () => {
    expect(parentOf('morze')).toBe('start');
    expect(parentOf('galeria-plaza')).toBe('plaza');
    expect(parentOf('opinie')).toBe('start');
    expect(parentOf('start')).toBe('start');
  });
});

describe('neighbour', () => {
  it('sąsiedni slajd albo nic na krańcach i poza slajdami', () => {
    expect(neighbour('start', 1)).toBe('morze');
    expect(neighbour('morze', 1)).toBe('plaza');
    expect(neighbour('plaza', 1)).toBeUndefined();
    expect(neighbour('start', -1)).toBeUndefined();
    expect(neighbour('galeria-morze', 1)).toBeUndefined();
  });
});

describe('apartmentOf i tabKeys', () => {
  it('apartament z adresu slajdu i galerii, null poza nimi', () => {
    expect(apartmentOf('morze')).toBe('morze');
    expect(apartmentOf('galeria-plaza')).toBe('plaza');
    expect(apartmentOf('start')).toBeNull();
    expect(apartmentOf('opinie')).toBeNull();
  });

  it('dolny pasek zna Start i Opinie, menu komputerowe także apartament', () => {
    expect(tabKeys('opinie')).toEqual(['opinie', 'opinie']);
    expect(tabKeys('galeria-plaza')).toEqual(['start', 'plaza']);
    expect(tabKeys('start')).toEqual(['start', 'start']);
  });
});
