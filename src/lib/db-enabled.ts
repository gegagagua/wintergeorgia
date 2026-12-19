/** True when bookings and the catalog live in Postgres rather than in memory. */
export function dbEnabled(): boolean {
  return Boolean(process.env.DATABASE_URL) && process.env.GW_MEMORY_BOOKINGS !== "1";
}
