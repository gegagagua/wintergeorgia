import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale, getFormatter, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Table, THead, TR, TH, TD } from "@/components/ui/table";
import { articles } from "@/content/articles";
import { getArticles } from "@/lib/news";
import { findResort } from "@/content/resorts";
import { getRoute } from "@/lib/catalog";
import { ResortVideos } from "@/components/resort-videos";
import { RelatedStrip } from "@/components/related-strip";
import { relatedForArticle } from "@/lib/related";
import { categoryName } from "@/lib/section-names";
import { pageMetadata } from "@/lib/metadata";
import { videoObjectLd, breadcrumbLd, newsArticleLd, faqLd } from "@/lib/jsonld";
import { articleImage, distinctCovers } from "@/lib/images";
import { PageHero } from "@/components/page-hero";
import { Photo } from "@/components/photo";
import { Slider } from "@/components/slider";
import { TripCard } from "@/components/trip-card";
import type { Locale } from "@/i18n/routing";
import type { Article } from "@/content/types";

export function generateStaticParams() {
  // Q&A pages live under /answers; their /journal URLs 301-redirect.
  return articles.filter((a) => a.template !== "qa").map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const l = locale as Locale;
  const a = (await getArticles()).find((x) => x.slug === slug && x.template !== "qa");
  if (!a) return {};
  return pageMetadata({
    locale: l,
    path: `/journal/${slug}`,
    title: a.title[l],
    description: a.excerpt[l],
    ogTitle: a.title[l],
    ogImage: articleImage(a),
    publishedTime: a.publishedAt,
    modifiedTime: a.updatedAt,
    // Drafts are noindex; still browsable with the URL.
    index: !a.draft,
  });
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const l = locale as Locale;
  setRequestLocale(l);
  const fmt = await getFormatter();
  const [th, tr] = await Promise.all([getTranslations("home"), getTranslations("pages")]);
  const a = (await getArticles()).find((x) => x.slug === slug && x.template !== "qa");
  if (!a) notFound();

  const resort = a.resort ? findResort(a.resort) : undefined;
  const route = a.route ? await getRoute(a.route) : undefined;
  const ctaRoute = a.ctaRoute ? await getRoute(a.ctaRoute) : route;
  const ctaResort = a.ctaResort ? findResort(a.ctaResort) : resort;

  const related = (await getArticles())
    .filter((x) => x.slug !== a.slug && x.template === a.template)
    .slice(0, 6);

  const template = a.template ?? "news";

  const ta = await getTranslations("answers");
  const covers = distinctCovers([a, ...related]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            breadcrumbLd(l, [
              { name: "Home", path: "/" },
              { name: "Journal", path: "/journal" },
              { name: a.title[l], path: `/journal/${a.slug}` },
            ]),
            newsArticleLd({
              locale: l,
              slug: a.slug,
              headline: a.title[l],
              description: a.excerpt[l],
              image: articleImage(a),
              datePublished: a.publishedAt,
              dateModified: a.updatedAt ?? a.publishedAt,
              author: a.author,
            }),
            ...(a.youtubeId
              ? [videoObjectLd({ youtubeId: a.youtubeId, name: a.title[l], description: a.excerpt[l], uploadDate: a.publishedAt })]
              : []),
            ...(a.faqs && a.faqs.length > 0
              ? [faqLd(a.faqs.map((f) => ({ q: f.q[l], a: f.a[l] })))]
              : []),
          ]),
        }}
      />
      <PageHero
        view={a.resort ?? "gudauri"}
        locale={l}
        size="detail"
        crumbs={[{ name: "Home", path: "/" }, { name: "Journal", path: "/journal" }, { name: a.title[l] }]}
        lead={
          <>
            <span>{categoryName(a.category, l)}</span>
            <span className="tabular">{fmt.dateTime(new Date(a.publishedAt), { day: "numeric", month: "long", year: "numeric" })}</span>
            {a.isAlert ? <span className="rounded-pill bg-night/80 px-2">{th("alert")}</span> : null}
            {a.draft ? <span className="rounded-pill bg-night/80 px-2">{tr("draft")}</span> : null}
          </>
        }
        title={a.title[l]}
      />

      <div className="site-container grid items-start gap-8 py-10 md:py-12 lg:grid-cols-[1fr_360px] lg:gap-10">
        <article className="min-w-0">
          <p className="max-w-[680px] font-serif text-[22px] leading-[1.55]">{a.excerpt[l]}</p>
          <div className="gw-pan-y relative mt-8 aspect-[4/3] overflow-hidden rounded-lg bg-glacier md:aspect-[2/1]">
            <Photo src={covers[0]!} alt="" fill quality={60} sizes="(max-width: 1024px) 110vw, 900px" className="object-cover" />
          </div>
          <div className="max-w-[680px]">
          {a.youtubeId ? (
            <ResortVideos
              videos={[{ youtubeId: a.youtubeId, title: a.title }]}
              locale={l}
              className="mt-6 md:grid-cols-1 lg:grid-cols-1"
            />
          ) : null}

          {a.body[l] ? (
            <div className="prose prose-neutral mt-6 max-w-none">
              {a.body[l].split("\n\n").map((p, i) => (
                <p key={i} className="mt-5 text-[18px] leading-[1.65] text-ink">
                  {p}
                </p>
              ))}
            </div>
          ) : null}

          {template === "comparison" && a.comparison ? (
            <section className="mt-8">
              <Table>
                <THead>
                  <TR>
                    {a.comparison.headers.map((h, i) => (
                      <TH key={i} align={i === 0 ? "left" : "right"}>
                        {h[l]}
                      </TH>
                    ))}
                  </TR>
                </THead>
                <tbody>
                  {a.comparison.rows.map((row, i) => (
                    <TR key={i}>
                      <TD>{row.label[l]}</TD>
                      {row.values.map((v, j) => (
                        <TD key={j} align="right">
                          {v[l]}
                        </TD>
                      ))}
                    </TR>
                  ))}
                </tbody>
              </Table>
              {a.comparison.verdict ? (
                <p className="mt-5 rounded-lg border border-line bg-surface p-5 font-medium text-ink">
                  {a.comparison.verdict[l]}
                </p>
              ) : null}
            </section>
          ) : null}

          {a.faqs && a.faqs.length > 0 ? (
            <section className="mt-10">
              <h2 className="font-serif text-[24px] leading-[32px]">
                {tr("commonQuestions")}
              </h2>
              <dl className="mt-5 grid gap-3">
                {a.faqs.map((f, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-line bg-surface p-5"
                  >
                    <dt className="font-medium text-ink">{f.q[l]}</dt>
                    <dd className="mt-2 text-small text-ink-muted">
                      {f.a[l]}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}

          <div className="mt-10 border-t border-line pt-6 text-small text-ink-muted">
            <p>{a.author}</p>
            {a.sourceUrl ? (
              <p className="mt-1">
                {tr("source")}{" "}
                <a href={a.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-link underline">
                  {a.sourceName ?? new URL(a.sourceUrl).hostname}
                </a>
              </p>
            ) : null}
          </div>

          </div>
        </article>
        <TripCard route={ctaRoute} resort={ctaResort} locale={l} />
      </div>

      {related.length > 0 ? (
        <section className="overflow-hidden border-t border-line bg-surface-raised py-12">
          <Slider title={tr("moreNews")} labels={{ prev: th("prev"), next: th("next") }}>
            {related.map((x, i) => (
              <li key={x.slug} className="w-[78vw] max-w-[340px]">
                <Link href={`/journal/${x.slug}` as never} data-tilt className="group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-surface transition-colors duration-150 hover:border-primary">
                  <span className="gw-pan-x relative block h-[190px] overflow-hidden bg-glacier">
                    <Photo src={covers[i + 1]!} alt="" fill quality={60} sizes="440px" className="object-cover" />
                  </span>
                  <span className="block p-5">
                    <span className="block text-small text-ink-muted">{categoryName(x.category, l)}</span>
                    <span className="mt-1 block font-serif text-[20px] font-semibold leading-[28px] group-hover:text-primary">{x.title[l]}</span>
                  </span>
                </Link>
              </li>
            ))}
          </Slider>
        </section>
      ) : null}

      <RelatedStrip items={await relatedForArticle(a.slug, l)} title={ta("related")} />
    </>
  );
}

// Keep the Article import linter-friendly for authors reading the file.
void (null as unknown as Article);
