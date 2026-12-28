/** Calendar date in Tbilisi (UTC+4, no DST) as YYYY-MM-DD. */
export function tbilisiDate(now: Date = new Date(), offsetDays = 0): string {
  return new Date(now.getTime() + 4 * 3_600_000 + offsetDays * 86_400_000).toISOString().slice(0, 10);
}

/** False for events saved at 00:00 in Tbilisi: their hour is not announced yet. */
export function hasStartTime(iso: string): boolean {
  return new Date(iso).getTime() % 86_400_000 !== 20 * 3_600_000;
}
