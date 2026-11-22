import { describe, expect, it } from 'vitest';
import { dateIssues, isPhoneComplete, isRangeBusy, nextDay } from './booking-form';

// Zajęte noce 2026-07-10 i 2026-07-11: gość przyjeżdża 10, wyjeżdża 12.
const booked = new Set(['2026-07-10', '2026-07-11']);

describe('nextDay', () => {
  it('przechodzi przez koniec miesiąca i roku', () => {
    expect(nextDay('2026-07-31')).toBe('2026-08-01');
    expect(nextDay('2026-12-31')).toBe('2027-01-01');
  });
});

describe('isRangeBusy', () => {
  it('bez kalendarza albo bez przyjazdu nie blokuje', () => {
    expect(isRangeBusy(undefined, '2026-07-10', '2026-07-12')).toBe(false);
    expect(isRangeBusy(booked, '', '2026-07-12')).toBe(false);
  });

  it('wyjazd w dniu przyjazdu kolejnego gościa jest dozwolony', () => {
    expect(isRangeBusy(booked, '2026-07-07', '2026-07-10')).toBe(false);
  });

  it('blokuje zakres obejmujący zajętą noc', () => {
    expect(isRangeBusy(booked, '2026-07-07', '2026-07-11')).toBe(true);
    expect(isRangeBusy(booked, '2026-07-11', '2026-07-14')).toBe(true);
  });

  it('bez wyjazdu sprawdza jedną noc od przyjazdu', () => {
    expect(isRangeBusy(booked, '2026-07-10', '')).toBe(true);
    expect(isRangeBusy(booked, '2026-07-12', '')).toBe(false);
  });
});

describe('dateIssues', () => {
  it('przyjazd w przeszłości i wyjazd nie po przyjeździe', () => {
    expect(dateIssues('2026-07-01', '2026-07-03', '2026-07-05')).toEqual({
      past: true,
      reversed: false,
    });
    expect(dateIssues('2026-07-08', '2026-07-08', '2026-07-05')).toEqual({
      past: false,
      reversed: true,
    });
    expect(dateIssues('', '', '2026-07-05')).toEqual({ past: false, reversed: false });
  });
});

describe('isPhoneComplete', () => {
  it('wymaga co najmniej 9 cyfr', () => {
    expect(isPhoneComplete('+48 537 433 347')).toBe(true);
    expect(isPhoneComplete('12345678')).toBe(false);
    expect(isPhoneComplete('123 45')).toBe(false);
  });
});
