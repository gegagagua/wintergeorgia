import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Card } from "@/components/ui/card";
import { articles } from "@/content/articles";
import { getAnswers } from "@/lib/answers";
import { TOPIC_LABELS, sectionName } from "@/lib/section-names";
import { findResort } from "@/content/resorts";
import { getRoute } from "@/lib/catalog";
import { RelatedStrip } from "@/components/related-strip";
import { relatedForArticle } from "@/lib/related";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbLd, faqLd } from "@/lib/jsonld";
import { PageHero } from "@/components/page-hero";
import { TripCard } from "@/components/trip-card";
import type { Locale } from "@/i18n/routing";

export function generateStaticParams() {
  return articles.filter((a) => a.template === "qa").map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const l = locale as Locale;
  const a = (await getAnswers(l)).find((x) => x.slug === slug);
  if (!a) return {};
  return pageMetadata({
    locale: l,
    path: `/answers/${slug}`,
    title: a.title[l],
    description: a.text,
    ogTitle: a.title[l],
    index: !a.draft,
  });
}

export default async function AnswerPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const l = locale as Locale;
  setRequestLocale(l);
  const [fmt, t, all] = await Promise.all([getFormatter(), getTranslations("answers"), getAnswers(l)]);
  const label = sectionName({ name: "Answers", path: "/answers" }, l);
  const a = all.find((x) => x.slug === slug);
  if (!a) notFound();

  const resort = a.resort ? findResort(a.resort) : undefined;
  const ctaRoute = a.ctaRoute ? await getRoute(a.ctaRoute) : undefined;
  const ctaResort = a.ctaResort ? findResort(a.ctaResort) : resort;
  const siblings = all
    .filter((x) => x.slug !== a.slug && x.topic === a.topic)
    .slice(0, 2);

  const dateModified = a.updatedAt ?? a.publishedAt;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            breadcrumbLd(l, [
              { name: "Home", path: "/" },
              { name: label, path: "/answers" },
              { name: a.title[l], path: `/answers/${a.slug}` },
            ]),
            faqLd([{ q: a.title[l], a: a.text }, ...a.followUps]),
          ]),
        }}
      />

      <>
        <PageHero view={a.resort ?? "gudauri"} locale={l} size="detail" crumbs={[ { name: "Home", path: "/" }, { name: label, path: "/answers" }, { name: a.title[l] }, ]} lead={
          <>
            <span>{a.topic ? TOPIC_LABELS[a.topic][l] : label}</span>
            <span className="tabular">{t("updated")} {fmt.dateTime(new Date(dateModified), { day: "numeric", month: "long", year: "numeric" })}</span>
          </>
        } title={a.title[l]} />
        <article className="site-container py-10 md:py-12">
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px] lg:gap-10">
          <div className="max-w-[720px]">
          <p className="font-serif text-[22px] leading-[1.55]">{a.text}</p>

          {a.body[l] ? (
            <div className="prose prose-neutral mt-6 max-w-none">
              {a.body[l].split("\n\n").map((p, i) => (
                <p key={i} className="mt-5 text-[18px] leading-[1.65] text-ink">
                  {p}
                </p>
              ))}
            </div>
          ) : null}

          {a.followUps.length > 0 ? (
            <section className="mt-10">
              <h2 className="font-serif text-[24px] leading-[32px]">{t("followUp")}</h2>
              <dl className="mt-5 grid gap-3">
                {a.followUps.map((f, i) => (
                  <div key={i} className="rounded-lg border border-line bg-surface p-5">
                    <dt className="font-medium text-ink">{f.q}</dt>
                    <dd className="mt-2 text-small text-ink-muted">{f.a}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}

          </div>
          <TripCard route={ctaRoute} resort={ctaResort} locale={l} />
        </div>

        {siblings.length > 0 ? (
          <section className="mt-14 border-t border-line pt-10">
            <h2 className="mb-6 font-serif text-[24px] leading-[32px]">{t("more")}</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {siblings.map((x) => (
                <Link key={x.slug} href={`/answers/${x.slug}` as never} className="group">
                  <Card interactive className="h-full">
                    <p className="text-small text-ink-muted">{x.topic ? TOPIC_LABELS[x.topic][l] : label}</p>
                    <h3 className="mt-1 font-serif text-[20px] leading-[28px] group-hover:text-primary">{x.title[l]}</h3>
                    <p className="mt-2 line-clamp-2 text-small text-ink-muted">
                      {x.text}
                    </p>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
        </article>
      </>

      <RelatedStrip items={await relatedForArticle(a.slug, l)} title={t("related")} />
    </>
  );
}
