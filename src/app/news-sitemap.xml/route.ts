import { routing } from "@/i18n/routing";
import { getArticles } from "@/lib/news";
import { localeUrl } from "@/lib/site";
import { escapeXml, xmlResponse } from "@/lib/xml";

export const revalidate = 900;

const TWO_DAYS_MS = 48 * 60 * 60 * 1000;

/** Google News sitemap: by its rules, only articles from the last two days. */
export async function GET() {
  const fresh = (await getArticles()).filter(
    (a) => a.template !== "qa" && !a.draft && Date.now() - new Date(a.publishedAt).getTime() < TWO_DAYS_MS,
  );
  const entries = fresh.flatMap((a) =>
    routing.locales.map(
      (l) => `<url><loc>${escapeXml(localeUrl(l, `/journal/${a.slug}`))}</loc><news:news><news:publication><news:name>georgiawinter</news:name><news:language>${l}</news:language></news:publication><news:publication_date>${a.publishedAt}</news:publication_date><news:title>${escapeXml(a.title[l])}</news:title></news:news></url>`,
    ),
  );
  return xmlResponse(
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">${entries.join("")}</urlset>`,
  );
}
