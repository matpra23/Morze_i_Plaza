/** Data w czasie lokalnym jako `YYYY-MM-DD` (toISOString przesunąłby dzień przez UTC). */
export function toIsoDay(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${m}-${d}`;
}

/**
 * Czy dzień ma być niedostępny w kalendarzu.
 * `booked` to zajęte noce: data oznacza noc zaczynającą się tego dnia.
 * Bez `checkIn` wybierany jest przyjazd, więc blokuje zajęta noc tego dnia.
 * Z `checkIn` blokuje dzień, jeśli zakres między nim a przyjazdem obejmuje zajętą noc;
 * dzień przyjazdu kolejnego gościa zostaje dostępny jako wyjazd.
 */
export function isDayDisabled(day: string, booked: ReadonlySet<string>, checkIn?: string): boolean {
  if (!checkIn) return booked.has(day);
  const [from, to] = day < checkIn ? [day, checkIn] : [checkIn, day];
  for (const night of booked) if (night >= from && night < to) return true;
  return false;
}
