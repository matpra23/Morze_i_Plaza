import { isDayDisabled, toIsoDay } from './booking-dates';

/** Następny dzień jako `YYYY-MM-DD`. */
export function nextDay(iso: string): string {
  const date = new Date(`${iso}T12:00:00`);
  date.setDate(date.getDate() + 1);
  return toIsoDay(date);
}

/**
 * Czy pobyt od `checkIn` do `checkOut` obejmuje zajętą noc (`booked`, jak w `isDayDisabled`).
 * Bez wyjazdu albo z wyjazdem nie po przyjeździe sprawdza jedną noc od przyjazdu.
 */
export function isRangeBusy(
  booked: ReadonlySet<string> | undefined,
  checkIn: string,
  checkOut: string,
): boolean {
  if (!booked || !checkIn) return false;
  return checkOut > checkIn
    ? isDayDisabled(checkOut, booked, checkIn)
    : isDayDisabled(checkIn, booked);
}

/** Błędy dat poza zajętością: przyjazd przed `min` (dziś) i wyjazd nie po przyjeździe. */
export function dateIssues(checkIn: string, checkOut: string, min: string) {
  return {
    past: Boolean(checkIn && checkIn < min),
    reversed: Boolean(checkIn && checkOut && checkOut <= checkIn),
  };
}

/** Numer ma co najmniej 9 cyfr (bez prefiksu kraju wystarczy 9). */
export function isPhoneComplete(phone: string): boolean {
  return phone.replace(/\D/g, '').length >= 9;
}
