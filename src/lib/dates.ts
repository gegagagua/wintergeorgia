/** Calendar date in Tbilisi (UTC+4, no DST) as YYYY-MM-DD. */
export function tbilisiDate(now: Date = new Date(), offsetDays = 0): string {
  return new Date(now.getTime() + 4 * 3_600_000 + offsetDays * 86_400_000).toISOString().slice(0, 10);
}
