import { describe, expect, it } from 'vitest';
import { isDayDisabled, toIsoDay } from './booking-dates';

// Zajęte noce 2026-07-10 i 2026-07-11: gość przyjeżdża 10, wyjeżdża 12.
const booked = new Set(['2026-07-10', '2026-07-11']);

describe('isDayDisabled', () => {
  it('bez przyjazdu blokuje dni z zajętą nocą', () => {
    expect(isDayDisabled('2026-07-10', booked)).toBe(true);
    expect(isDayDisabled('2026-07-12', booked)).toBe(false);
  });

  it('dzień przyjazdu kolejnego gościa można wybrać jako wyjazd', () => {
    expect(isDayDisabled('2026-07-10', booked, '2026-07-07')).toBe(false);
  });

  it('blokuje wyjazd za zajętą nocą', () => {
    expect(isDayDisabled('2026-07-11', booked, '2026-07-07')).toBe(true);
    expect(isDayDisabled('2026-07-14', booked, '2026-07-07')).toBe(true);
  });

  it('blokuje wcześniejszy dzień, gdy zakres do przyjazdu obejmuje zajętą noc', () => {
    expect(isDayDisabled('2026-07-09', booked, '2026-07-13')).toBe(true);
    expect(isDayDisabled('2026-07-12', booked, '2026-07-14')).toBe(false);
  });
});

describe('toIsoDay', () => {
  it('używa daty lokalnej', () => {
    expect(toIsoDay(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
  });
});
