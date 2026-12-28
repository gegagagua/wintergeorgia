/** URL name from a title: Latin letters and digits. Georgian and Russian titles fall back to `fallback`. */
export function slugify(title: string, fallback: string): string {
  const slug = title
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 60)
    .replace(/^-+|-+$/g, "");
  return slug.length >= 3 ? slug : fallback;
}

/** Ends in a random part: two organisers can send events with the same name and date. */
export function eventSlug(title: string, date: string): string {
  return `${slugify(title, "event")}-${date}-${crypto.randomUUID().slice(0, 4)}`;
}
