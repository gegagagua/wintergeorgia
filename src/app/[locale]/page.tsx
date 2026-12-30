import type { Metadata } from "next";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { StatusBoard } from "@/components/status-board";
import { LinkButton } from "@/components/ui/button";
import { SectionHeader } from "@/components/ui/section-header";
import { SubscribeForm } from "@/components/subscribe-form";
import { RouteBoard } from "@/components/route-board";
import { categoryName } from "@/lib/section-names";
import type { ReactNode } from "react";
import type { ResortSlug, RouteSlug } from "@/content/types";
import { HomeHero, type HeroSlide } from "@/components/home-hero";
import { Photo } from "@/components/photo";
import { RoadJourney } from "@/components/road-journey";
import { Slider } from "@/components/slider";
import { getRoads } from "@/lib/conditions";
import { articleImage, resortImages } from "@/lib/images";
import { routeFromPrice } from "@/lib/route-pricing";
import { getWeather } from "@/lib/weather";
import { HowItWorks } from "@/components/how-it-works";
import { Testimonials } from "@/components/testimonials";
import { resorts } from "@/content/resorts";
import { getRoutes } from "@/lib/catalog";
import { getResorts, getUpcomingEvents } from "@/lib/content";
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

/** Route offered when a resort is picked on the first screen. */
const HERO_ROUTE: Partial<Record<ResortSlug, RouteSlug>> = {
  gudauri: "tbilisi-gudauri",
  kazbegi: "tbilisi-kazbegi",
  bakuriani: "tbilisi-bakuriani",
  hatsvali: "kutaisi-airport-mestia",
  goderdzi: "batumi-goderdzi",
};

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
  const fmt = await getFormatter();

  const tr = await getTranslations("route");
  const ts = await getTranslations("status");
  const tc = await getTranslations("conditions");
  const heroResorts = (await getResorts()).filter((r) => r.slug !== "tetnuldi");
  const heroOrder = ["gudauri", "kazbegi", "bakuriani", "hatsvali", "goderdzi"];
  const slides: HeroSlide[] = (
    await Promise.all(
      heroResorts.map(async (r) => {
        const w = await getWeather(r);
        const route = HERO_ROUTE[r.slug];
        return route && routes.some((x) => x.slug === route)
          ? {
              slug: r.slug,
              // Hatsvali is the lift above Mestia; the town is the name people travel to.
              name: r.slug === "hatsvali" ? { en: "Mestia", ru: "Местия", ka: "მესტია" }[l] : r.name[l],
              facts: w ? t("tabWeather", { m: r.altMaxM, t: `${w.tempC > 0 ? "+" : ""}${w.tempC}` }) : t("tabHeight", { m: r.altMaxM }),
              route,
            }
          : null;
      }),
    )
  )
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .sort((a, b) => heroOrder.indexOf(a.slug) - heroOrder.indexOf(b.slug));

  const pass = (await getRoads()).find((r) => r.slug === "jvari-pass");
  const gudauri = heroResorts.find((r) => r.slug === "gudauri");
  const kazbegiRoute = routes.find((r) => r.slug === "tbilisi-kazbegi");
  const kazbegiFrom = kazbegiRoute ? routeFromPrice(kazbegiRoute) : null;
  const stop = (title: string, body: string, extra?: ReactNode) => (
    <>
      <h3 className="font-serif text-[36px] leading-[44px] md:text-[52px] md:leading-[60px] md:[&:lang(ka)]:text-[42px]">{title}</h3>
      <p className="mt-3 text-white/90">{body}</p>
      {extra ? <div className="mt-5 flex flex-wrap items-center gap-3">{extra}</div> : null}
    </>
  );
  const stops = [
    stop(t("stop1Title"), t("stop1Body")),
    stop(
      gudauri?.name[l] ?? "",
      gudauri ? t("stop2Body", { min: gudauri.altMinM, max: gudauri.altMaxM, n: gudauri.liftsTotal }) : "",
      <LinkButton href="/resorts/gudauri" variant="outline" tone="dark">{t("aboutResort")}</LinkButton>,
    ),
    stop(
      pass?.name[l] ?? "",
      t("stop3Body"),
      <>
        <LinkButton href="/road-status" variant="outline" tone="dark">{tc("road")}</LinkButton>
        <span className="text-small text-white/90">{pass?.report ? ts(pass.report.status) : tc("noReport")}</span>
      </>,
    ),
    stop(
      t("stop4Title"),
      t("stop4Body"),
      <>
        <LinkButton href="/transfers/tbilisi-kazbegi" variant="cta" arrow>{t("ctaBook")}</LinkButton>
        {kazbegiFrom ? <span className="tabular text-small text-white/90">{kazbegiFrom.priceGel} ₾{kazbegiFrom.perSeat ? tr("perSeat") : t("perVehicle")}</span> : null}
      </>,
    ),
  ];

  const featured = (await getUpcomingEvents()).slice(0, 8);
  const latest = (await getArticles()).slice(0, 3);
  // Three stories, three different photos.
  const covers: string[] = [];
  for (const a of latest) {
    const spare = [articleImage(a), "/routes/gudauri-kazbegi.jpg", "/routes/mestia-hatsvali.jpg", "/routes/kutaisi-airport-mestia.jpg"];
    covers.push(spare.find((src) => !covers.includes(src)) ?? articleImage(a));
  }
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

      {/* First screen: the real mountains, a resort switch, and the booking bar */}
      <HomeHero
        locale={l}
        slides={slides}
        routes={routes.map(({ slug, distanceKm, durationMin, requires4x4, prices, from, to }) => ({
          slug,
          distanceKm,
          durationMin,
          requires4x4,
          prices,
          label: `${from[l]} → ${to[l]}`,
        }))}
        labels={{ group: t("pickResort"), prev: t("prev"), next: t("next"), pause: t("pause"), play: t("play") }}
      >
        <h1 className="max-w-[16ch] font-serif text-[36px] leading-[1.12] md:text-[52px] lg:text-[64px] [&:lang(ka)]:max-w-[21ch] [&:lang(ka)]:text-[30px] md:[&:lang(ka)]:text-[42px] lg:[&:lang(ka)]:text-[48px]">
          {t("heroTitle")}
        </h1>
        <p className="mt-4 max-w-[46ch] text-white/90 md:mt-5">{t("heroBody")}</p>
      </HomeHero>

      <section className="bg-night py-10 text-snow md:py-12">
        <div className="site-container">
          <h2 className="mb-4 font-serif text-[22px] leading-[30px]">{t("liveBoardTitle")}</h2>
          <StatusBoard locale={l} tone="dark" />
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

      <RoadJourney title={t("roadTitle")} heightLabel={t("roadHeight")} unit={t("metre")} stops={stops} />

      <HowItWorks />

      {/* Resorts */}
      <section className="overflow-hidden border-t border-line bg-surface-raised py-12 md:py-16">
        <Slider
          title={t("sectionResortsTitle")}
          labels={{ prev: t("prev"), next: t("next") }}
          action={
            <LinkButton href="/resorts" variant="ghost" size="sm">
              {t("allResorts")}
            </LinkButton>
          }
        >
          {resorts.map((r) => (
            <li key={r.slug} className="w-[78vw] max-w-[340px] md:w-[360px] md:max-w-none">
              <Link href={`/resorts/${r.slug}` as never} data-tilt className="group relative block h-full pb-7">
                <span className="gw-pan-x relative block h-[380px] overflow-hidden rounded-lg bg-glacier md:h-[440px]">
                  <Photo src={resortImages[r.slug].src} alt={resortImages[r.slug].alt} fill quality={60} sizes="(max-width: 768px) 110vw, 660px" className="object-cover" />
                </span>
                <span data-near className="absolute inset-x-4 bottom-0 block rounded-md border border-line bg-surface p-4 text-ink">
                  <span className="block font-serif text-[24px] font-semibold leading-[32px] group-hover:text-primary">{r.name[l]}</span>
                  <span className="tabular mt-1 flex flex-wrap gap-x-4 text-small text-ink-muted">
                    <span>{t("altitudeRange", { min: r.altMinM, max: r.altMaxM })}</span>
                    <span>{r.isLiftResort ? t("liftsCount", { n: r.liftsTotal }) : t("backcountry")}</span>
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </Slider>
      </section>

      {/* Verified reviews — rendered only after real reviews exist */}
      {topReviews.length > 0 ? (
        <div className="border-b border-line">
          <Testimonials reviews={topReviews} rating={agg} locale={l} />
        </div>
      ) : null}

      {/* Events: big dates, side by side */}
      {featured.length > 0 ? (
        <section className="overflow-hidden py-12 md:py-16">
          <Slider
            title={t("sectionEventsTitle")}
            labels={{ prev: t("prev"), next: t("next") }}
            action={
              <LinkButton href="/events" variant="ghost" size="sm">
                {t("allEvents")}
              </LinkButton>
            }
          >
            {featured.map((e) => {
              const when = new Date(e.startsAt);
              return (
                <li key={e.slug} className="w-[82vw] max-w-[400px] md:w-[400px]">
                  <Link href={`/events/${e.slug}` as never} data-tilt className="group flex h-full min-h-[300px] flex-col rounded-lg border border-line bg-surface p-5 transition-colors duration-150 hover:border-primary md:p-6">
                    <span data-near className="flex items-end gap-3">
                      <span className="tabular font-serif text-[72px] font-semibold leading-[72px]">{fmt.dateTime(when, { day: "numeric" })}</span>
                      <span className="pb-1 text-small text-ink-muted">
                        <span className="block text-[17px] leading-[24px] text-ink">{fmt.dateTime(when, { month: "long" })}</span>
                        {fmt.dateTime(when, { weekday: "long" })}
                      </span>
                    </span>
                    <span className="mt-auto block pt-6 font-serif text-[22px] font-semibold leading-[30px] group-hover:text-primary">{e.title[l]}</span>
                    <span className="mt-2 line-clamp-2 text-small text-ink-muted">{e.body[l]}</span>
                  </Link>
                </li>
              );
            })}
          </Slider>
        </section>
      ) : null}

      {/* Journal: one lead story, two beside it */}
      <section className="border-t border-line bg-surface-raised py-12 md:py-16">
        <div className="site-container">
          <SectionHeader
            title={t("sectionNewsTitle")}
            action={
              <LinkButton href="/journal" variant="ghost" size="sm">
                {t("allNews")}
              </LinkButton>
            }
          />
          <div className="grid gap-4 md:grid-cols-[1.35fr_1fr] md:grid-rows-2">
            {latest.map((a, i) => (
              <Link
                key={a.slug}
                href={`/journal/${a.slug}` as never}
                className={
                  "group grid overflow-hidden rounded-lg border border-line bg-surface transition-colors duration-150 hover:border-primary " +
                  (i === 0 ? "md:row-span-2 md:grid-rows-[1fr_auto]" : "grid-cols-[120px_1fr] md:grid-cols-[180px_1fr]")
                }
              >
                <span className={"gw-pan-y relative block overflow-hidden bg-glacier " + (i === 0 ? "h-[240px] md:h-auto md:min-h-[320px]" : "min-h-[150px]")}>
                  <Photo src={covers[i] ?? articleImage(a)} alt="" fill quality={60} sizes={i === 0 ? "(max-width: 768px) 110vw, 740px" : "220px"} className="object-cover" />
                </span>
                <span className="block p-4 md:p-5">
                  <span className="block text-small text-ink-muted">{categoryName(a.category, l)}</span>
                  <span className={"mt-1 block font-serif font-semibold group-hover:text-primary " + (i === 0 ? "text-[22px] leading-[30px] md:text-[28px] md:leading-[36px]" : "line-clamp-4 text-[18px] leading-[26px]")}>
                    {a.title[l]}
                  </span>
                  {i === 0 ? <span className="mt-2 line-clamp-2 text-small text-ink-muted">{a.excerpt[l]}</span> : null}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Closing dark section: CTA + subscribe */}
      <section className="relative overflow-hidden bg-glacier text-snow">
        <div className="gw-pan-y absolute inset-0 opacity-55">
          <Photo src="/terrain/kazbegi-d.webp" alt="" fill quality={60} sizes="100vw" className="object-cover" />
        </div>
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
          <div className="rounded-lg bg-night/85 p-5 md:p-6">
            <h2 className="font-serif text-[24px] leading-[1.2] md:text-[28px]">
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
