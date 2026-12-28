import type { Metadata } from "next";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { StatusBoard } from "@/components/status-board";
import { MountainScape } from "@/components/mountain-scape";
import { Card } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/button";
import { SectionHeader } from "@/components/ui/section-header";
import { CategoryTag } from "@/components/category-tag";
import { SubscribeForm } from "@/components/subscribe-form";
import { RouteBoard } from "@/components/route-board";
import { categoryName, regionName } from "@/lib/section-names";
import { QuickBookWidget } from "@/components/quick-book";
import { HowItWorks } from "@/components/how-it-works";
import { Testimonials } from "@/components/testimonials";
import { ResortThumb } from "@/components/resort-thumb";
import { resorts } from "@/content/resorts";
import { getRoutes } from "@/lib/catalog";
import { getUpcomingEvents } from "@/lib/content";
import { getArticles } from "@/lib/news";
import { aggregateRating, latestReviews } from "@/config/reviews";
import { reviewsLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/metadata";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const l = (await params).locale as Locale;
  const t = await getTranslations({ locale: l, namespace: "home" });
  return pageMetadata({
    locale: l,
    path: "/",
    title: t("metaTitle"),
    description: t("metaDescription"),
    ogTitle: t("heroTitle"),
  });
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const routes = await getRoutes();
  const l = locale as Locale;
  const t = await getTranslations("home");
  const tn = await getTranslations("nav");
  const fmt = await getFormatter();

  const featured = (await getUpcomingEvents()).slice(0, 2);
  const latest = (await getArticles()).slice(0, 3);
  const topReviews = latestReviews(5);
  const agg = aggregateRating();

  return (
    <>
      {/* Ratings only once the owner has approved five reviews tied to real bookings. */}
      {agg ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(reviewsLd({ itemName: "georgiawinter", aggregate: agg, reviews: topReviews })),
          }}
        />
      ) : null}

      {/* Hero: what we sell, the booking counter, and today's mountain bulletin */}
      <section className="relative overflow-hidden bg-glacier text-snow">
        <MountainScape
          variant="compact"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[320px] w-full text-snow opacity-40"
        />
        <div className="relative site-container py-10 lg:py-14">
          <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
            <div>
              <h1 className="max-w-[16ch] font-serif text-[36px] leading-[1.15] md:text-[48px] lg:text-[60px] lg:leading-[64px] [&:lang(ka)]:max-w-[18ch] [&:lang(ka)]:text-[30px] md:[&:lang(ka)]:text-[42px] lg:[&:lang(ka)]:text-[48px]">
                {t("heroTitle")}
              </h1>
              <p className="mt-5 max-w-[52ch] text-white/85">{t("heroBody")}</p>
              <div className="mt-5 hidden lg:block">
                <LinkButton href="/transfers" variant="outline" tone="dark">
                  {t("allRoutes")}
                </LinkButton>
              </div>
            </div>
            <QuickBookWidget
              routes={routes.map(({ slug, distanceKm, durationMin, requires4x4, prices, from, to }) => ({
                slug,
                distanceKm,
                durationMin,
                requires4x4,
                prices,
                label: `${from[l]} → ${to[l]}`,
              }))}
            />
          </div>
          <div className="mt-8 lg:mt-10">
            <h2 className="mb-3 font-serif text-[22px] leading-[30px]">{t("liveBoardTitle")}</h2>
            <StatusBoard locale={l} tone="dark" />
          </div>
        </div>
      </section>

      {/* Popular routes */}
      <section className="py-12">
        <div className="site-container">
          <SectionHeader
            title={t("sectionBookingsTitle")}
            action={
              <LinkButton href="/transfers" variant="ghost" size="sm" arrow>
                {t("allRoutes")}
              </LinkButton>
            }
          />
          <RouteBoard routes={routes.slice(0, 6)} />
        </div>
      </section>

      <HowItWorks />

      {/* Resorts */}
      <section className="border-t border-line bg-surface-raised py-12">
        <div className="site-container">
          <SectionHeader
            title={t("sectionResortsTitle")}
            action={
              <LinkButton href="/resorts" variant="ghost" size="sm" arrow>
                {tn("resorts")}
              </LinkButton>
            }
          />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {resorts.map((r, i) => (
              <Link key={r.slug} href={`/resorts/${r.slug}` as never} className="group" style={{ animationDelay: `${i * 40}ms` }}>
                <Card interactive className="flex h-full flex-col">
                  <ResortThumb slug={r.slug} />
                  <div className="mt-4 flex items-center gap-2 text-small">
                    <span className="text-ink-muted">{regionName(r.region, l)}</span>
                    {!r.isLiftResort ? <CategoryTag tone="alert">{t("backcountry")}</CategoryTag> : null}
                  </div>
                  <h3 className="mt-1 font-serif text-[24px] leading-[30px] group-hover:text-primary">
                    {r.name[l]}
                  </h3>
                  <p className="mt-2 line-clamp-3 flex-1 text-small text-ink-muted">
                    {r.description[l]}
                  </p>
                  <dl className="mt-4 flex items-center gap-5 border-t border-line pt-4 text-small text-ink-muted">
                    <div>
                      <dt className="sr-only">{t("altitude")}</dt>
                      <dd className="tabular">{t("altitudeRange", { min: r.altMinM, max: r.altMaxM })}</dd>
                    </div>
                    <span aria-hidden="true" className="text-line">|</span>
                    <div>
                      <dt className="sr-only">{t("lifts")}</dt>
                      <dd className="tabular">{t("liftsCount", { n: r.liftsTotal })}</dd>
                    </div>
                  </dl>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Verified reviews — rendered only after real reviews exist */}
      {topReviews.length > 0 ? (
        <div className="border-b border-line">
          <Testimonials reviews={topReviews} rating={agg} locale={l} />
        </div>
      ) : null}

      {/* Events */}
      {featured.length > 0 ? (
      <section className="site-container py-12">
        <SectionHeader
          title={t("sectionEventsTitle")}
          action={
            <LinkButton href="/events" variant="ghost" size="sm" arrow>
              {tn("events")}
            </LinkButton>
          }
        />
        <div className="grid gap-4 md:grid-cols-2">
          {featured.map((e) => (
            <Link key={e.slug} href={`/events/${e.slug}` as never} className="group">
              <Card interactive className="flex h-full flex-col">
                <div className="flex items-center gap-2">
                  <CategoryTag tone={e.category}>{categoryName(e.category, l)}</CategoryTag>
                  <p className="text-small tabular text-ink-muted">
                    {fmt.dateTime(new Date(e.startsAt), {
                      day: "numeric",
                      month: "long",
                      weekday: "short",
                    })}
                  </p>
                </div>
                <h3 className="mt-2 font-serif text-[24px] leading-[30px] group-hover:text-primary">
                  {e.title[l]}
                </h3>
                <p className="mt-2 line-clamp-2 flex-1 text-small text-ink-muted">
                  {e.body[l]}
                </p>
                <div className="mt-4 border-t border-line pt-4 text-small font-medium text-link">
                  {t("eventPage")}
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>
      ) : null}

      {/* Journal */}
      <section className="border-t border-line bg-surface-raised py-12">
        <div className="site-container">
          <SectionHeader
            title={t("sectionNewsTitle")}
            action={
              <LinkButton href="/journal" variant="ghost" size="sm" arrow>
                {tn("journal")}
              </LinkButton>
            }
          />
          <div className="grid gap-4 md:grid-cols-3">
            {latest.map((a, i) => (
              <Link key={a.slug} href={`/journal/${a.slug}` as never} className="group" style={{ animationDelay: `${i * 40}ms` }}>
                <Card interactive className="flex h-full flex-col">
                  <div className="flex items-center gap-2 text-small">
                    <CategoryTag tone={a.category}>{categoryName(a.category, l)}</CategoryTag>
                  </div>
                  <h3 className="mt-2 font-serif text-[20px] leading-[28px] group-hover:text-primary">
                    {a.title[l]}
                  </h3>
                  <p className="mt-2 line-clamp-3 flex-1 text-small text-ink-muted">
                    {a.excerpt[l]}
                  </p>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Closing dark section: CTA + subscribe */}
      <section className="relative overflow-hidden bg-night text-snow">
        <MountainScape
          variant="compact"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[60%] w-full text-snow"
        />
        <div className="relative site-container grid gap-10 py-12 md:grid-cols-2 md:py-20">
          <div>
            <h2 className="mt-2 font-serif text-[32px] leading-[1.25] md:text-[40px]">
              {t("readyTitle")}
            </h2>
            <div className="mt-6">
              <LinkButton href="/transfers" variant="cta" size="lg" arrow>
                {t("ctaBook")}
              </LinkButton>
            </div>
          </div>
          <div>
            <h2 className="mt-2 font-serif text-[24px] leading-[1.2] md:text-[28px]">
              {t("bulletinTitle")}
            </h2>
            <div className="mt-5">
              <SubscribeForm />
            </div>
            <p className="mt-3 text-small text-white/75">
              {t("bulletinPrivacy")}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
