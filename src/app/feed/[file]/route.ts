import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { getArticles } from "@/lib/news";
import { localeUrl, siteUrl } from "@/lib/site";
import { escapeXml, xmlResponse } from "@/lib/xml";

export const revalidate = 900;

export function generateStaticParams() {
  return routing.locales.map((l) => ({ file: `${l}.xml` }));
}

/** News feed per language at /feed/{locale}.xml, for Google's Follow button and feed readers. */
export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const locale = routing.locales.find((l) => file === `${l}.xml`);
  if (!locale) return new Response("Not found", { status: 404 });

  const t = await getTranslations({ locale, namespace: "site" });
  const items = (await getArticles())
    .filter((a) => a.template !== "qa" && !a.draft)
    .slice(0, 20)
    .map((a) => {
      const url = escapeXml(localeUrl(locale, `/journal/${a.slug}`));
      return `<item><title>${escapeXml(a.title[locale])}</title><link>${url}</link><guid>${url}</guid><pubDate>${new Date(a.publishedAt).toUTCString()}</pubDate><description>${escapeXml(a.excerpt[locale])}</description></item>`;
    });
  return xmlResponse(
    `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>georgiawinter</title><link>${escapeXml(localeUrl(locale, "/journal"))}</link><atom:link href="${siteUrl()}/feed/${locale}.xml" rel="self" type="application/rss+xml"/><description>${escapeXml(t("tagline"))}</description><language>${locale}</language>${items.join("")}</channel></rss>`,
    "application/rss+xml",
  );
}
