import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale, getFormatter, getTranslations } from "next-intl/server";
import { Photo } from "@/components/photo";
import { Card } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/button";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { StatusPill } from "@/components/ui/status-pill";
import { Price } from "@/components/ui/price";
import { Table, THead, TR, TH, TD } from "@/components/ui/table";
import { Link } from "@/i18n/navigation";
import { resorts } from "@/content/resorts";
import { getPlaces, getPrices, getResort, getUpcomingEvents } from "@/lib/content";
import { fillPriceFacts } from "@/lib/price-facts";
import { getRoutes } from "@/lib/catalog";
import { routeFromPrice } from "@/lib/route-pricing";
import { getArticles, getResortVideos } from "@/lib/news";
import { getSnow } from "@/lib/conditions";
import { getWeather } from "@/lib/weather";
import { seasonStateFor } from "@/config/season";
import { SeasonAlertForm } from "@/components/season-alert-form";
import { resortImages } from "@/lib/images";
import { ResortVideos } from "@/components/resort-videos";
import { Relief } from "@/components/relief";
import { ResortMap } from "@/components/resort-map";
import { RelatedStrip } from "@/components/related-strip";
import { relatedForResort } from "@/lib/related";
import { categoryName } from "@/lib/section-names";
import { siteUrl } from "@/lib/site";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbLd, videoObjectLd, touristAttractionLd, faqLd } from "@/lib/jsonld";
import type { Locale } from "@/i18n/routing";

export function generateStaticParams() {
  return resorts.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const l = locale as Locale;
  const r = await getResort(slug);
  if (!r) return {};
  const t = await getTranslations({ locale: l, namespace: "resort" });
  return pageMetadata({
    locale: l,
    path: `/resorts/${slug}`,
    title: t("guideTitle", { name: r.name[l] }),
    description: r.description[l],
    ogTitle: r.name[l],
  });
}

export default async function ResortPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const l = locale as Locale;
  setRequestLocale(l);
  const routes = await getRoutes();
  const fmt = await getFormatter();
  const t = await getTranslations("resort");
  const tc = await getTranslations("conditions");
  const tr = await getTranslations("route");

  const r = await getResort(slug);
  if (!r) notFound();

  const season = seasonStateFor(r);
  const [snow, weather] = await Promise.all([getSnow(r.slug), getWeather(r)]);
  const resortRoutes = routes.filter((rt) => rt.toResort === r.slug);
  const resortEvents = (await getUpcomingEvents()).filter((e) => e.resort === r.slug);
  const videos = await getResortVideos(r.slug);
  const resortArticles = (await getArticles()).filter((a) => a.resort === r.slug);
  const resortPlaces = (await getPlaces()).filter((p) => p.resort === r.slug);
  const resortPrice = (await getPrices()).find((p) => p.resort === r.slug);

  const bestFor = r.bestFor[l];
  const day = (iso: string) => fmt.dateTime(new Date(iso), { day: "numeric", month: "long", year: "numeric" });
  const ownFaqs = (r.faqs ?? []).flatMap((f) => {
    const a = fillPriceFacts(f.a[l], resortPrice);
    return a ? [{ q: f.q[l], a }] : [];
  });
  // One list for the page and the structured data: Google only accepts questions visitors can see.
  const generalFaqs = [
    { q: t("faqGetQ", { name: r.name[l] }), a: t("faqGetA") },
    ...(r.seasonFrom && r.seasonTo
      ? [{ q: t("faqOpenQ", { name: r.name[l] }), a: t("faqOpenA", { from: day(r.seasonFrom), to: day(r.seasonTo) }) }]
      : []),
  ];
  const faqs = [...generalFaqs.filter((g) => !ownFaqs.some((o) => o.q === g.q)), ...ownFaqs];
  const infoBlocks = [
    r.bestTime ? { key: "bestTime", title: t("bestTime"), body: r.bestTime[l] } : null,
    r.apresSki ? { key: "apresSki", title: t("apresSki"), body: r.apresSki[l] } : null,
    r.gearTips ? { key: "gearTips", title: t("gearTips"), body: r.gearTips[l] } : null,
    r.nearbyTowns ? { key: "nearbyTowns", title: t("nearbyTowns"), body: r.nearbyTowns[l] } : null,
  ].filter((x): x is { key: string; title: string; body: string } => x !== null);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            breadcrumbLd(l, [
              { name: t("home"), path: "/" },
              { name: t("resorts"), path: "/resorts" },
              { name: r.name[l], path: `/resorts/${r.slug}` },
            ]),
            ...videos.map((v) =>
              videoObjectLd({ youtubeId: v.youtubeId, name: v.title[l], description: v.description?.[l], uploadDate: v.at }),
            ),
            touristAttractionLd({
              locale: l,
              slug: r.slug,
              name: r.name[l],
              description: r.description[l],
              image: `${siteUrl()}${resortImages[r.slug].src}`,
              lat: r.lat,
              lng: r.lng,
            }),
            faqLd(faqs),
          ]),
        }}
      />

      {/* Hero */}
      <section data-hero className="relative -mt-[102px] overflow-hidden bg-glacier pt-[102px] text-snow">
        <Relief view={r.slug} locale={l} />
        <div className="site-container relative flex flex-col pb-6 pt-6 md:min-h-[max(620px,calc(92svh-102px))] md:pb-8 md:pt-8">
          <Breadcrumb
            tone="dark"
            items={[
              { name: t("home"), path: "/" },
              { name: t("resorts"), path: "/resorts" },
              { name: r.name[l] },
            ]}
          />
          <div className="flex flex-1 flex-col gap-8">
            <div className="max-w-[560px]">
              <h1 className="mt-2 font-serif text-[44px] leading-[52px] md:text-[76px] md:leading-[84px] md:[&:lang(ka)]:text-[60px]">
                {r.name[l]}
              </h1>
              <p className="mt-4 text-white/90">{r.description[l]}</p>
              <div className="mt-6 flex flex-wrap gap-2 text-small">
                <span className="rounded-pill border border-white/20 bg-white/5 px-3 py-1">
                  {t("altitudeRange", { min: r.altMinM, max: r.altMaxM })}
                </span>
                {r.slopeKm ? (
                  <span className="rounded-pill border border-white/20 bg-white/5 px-3 py-1">
                    {t("slopes", { n: r.slopeKm })}
                  </span>
                ) : null}
                {r.liftsTotal > 0 ? (
                  <span className="rounded-pill border border-white/20 bg-white/5 px-3 py-1">
                    {t("liftsCount", { n: r.liftsTotal })}
                  </span>
                ) : null}
                {r.seasonFrom ? (
                  <span className="rounded-pill border border-white/20 bg-white/5 px-3 py-1 tabular">
                    {fmt.dateTime(new Date(r.seasonFrom), { month: "short", day: "numeric" })} –{" "}
                    {r.seasonTo ? fmt.dateTime(new Date(r.seasonTo), { month: "short", day: "numeric" }) : ""}
                  </span>
                ) : null}
              </div>
            </div>

            <aside className="mt-[200px] rounded-lg bg-night/95 p-5 md:mt-auto">
              <p className="text-small text-white/70">
                {season.state === "open" ? t("liveAt", { name: r.name[l] }) : season.state === "preseason" ? t("preseason") : t("seasonClosed")}
              </p>
              {season.state === "open" ? (
                <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-6">
                  {weather ? (
                    <>
                      <Stat label={t("temperature")} value={`${weather.tempC > 0 ? "+" : ""}${weather.tempC}°C`} />
                      <Stat label={t("wind")} value={tc("windValue", { n: weather.windMs })} />
                    </>
                  ) : null}
                  {snow ? (
                    <>
                      <Stat label={t("topSnow")} value={`${snow.topCm} cm`} />
                      <Stat label={t("baseSnow")} value={`${snow.baseCm} cm`} />
                      <Stat label={t("new24h")} value={`+${snow.new24hCm} cm`} />
                      <Stat label={t("liftsHeading")} value={`${snow.liftsOpen}/${snow.liftsTotal}`} />
                    </>
                  ) : (
                    <p className="col-span-2 text-small text-white/80 md:col-span-4">{t("notMeasuredYet")}</p>
                  )}
                </div>
              ) : season.state === "preseason" ? (
                <div className="mt-3">
                  <p className="font-serif text-[22px] leading-[28px] text-snow">
                    {season.daysToOpen === undefined
                      ? t("preseason")
                      : season.daysToOpen === 0
                      ? t("opensToday")
                      : season.daysToOpen === 1
                        ? t("opensTomorrow")
                        : t("opensInDays", { n: season.daysToOpen })}
                  </p>
                  <p className="mt-1 text-small text-white/70 tabular">
                    {season.opensOn ? fmt.dateTime(new Date(season.opensOn), { day: "numeric", month: "long" }) : null}
                  </p>
                  <p className="mt-3 text-small text-white/60">{t("notMeasuredYet")}</p>
                  <div className="mt-4">
                    <SeasonAlertForm resort={r.slug} tone="dark" />
                  </div>
                </div>
              ) : (
                <p className="mt-3 text-small text-white/70">{t("backNextWinter")}</p>
              )}
              <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                <LinkButton href="/transfers" variant="cta" size="sm">
                  {t("bookTransfer")}
                </LinkButton>
                <LinkButton href="/snow-report" variant="outline" size="sm" tone="dark">
                  {t("fullReport")}
                </LinkButton>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <div className="site-container pt-10">
        <div className="gw-pan-y relative aspect-[4/3] overflow-hidden rounded-md bg-glacier md:aspect-[21/9]">
          <Photo
            src={resortImages[r.slug].src}
            alt={resortImages[r.slug].alt}
            fill
            quality={60}
            sizes="(max-width: 1240px) 94vw, 1176px"
            className="object-cover"
          />
        </div>
      </div>

      {/* Highlights + best for */}
      <section className="site-container py-12">
        <div className="grid gap-8 md:grid-cols-[2fr_1fr]">
          <div>
            <h2 className="font-serif text-[28px] leading-[36px]">{t("whatMakesItWorth")}</h2>
            <ul className="mt-5 grid gap-3">
              {r.highlights.map((h, i) => (
                <li key={i} className="flex gap-3 rounded-lg border border-line bg-surface p-4">
                  <span aria-hidden="true" className="mt-1 h-2 w-2 shrink-0 rounded-full bg-accent" />
                  <span>{h[l]}</span>
                </li>
              ))}
            </ul>
          </div>
          <aside className="rounded-lg border border-line bg-surface-raised p-5">
            <p className="text-small text-ink-muted">{t("bestFor")}</p>
            <p className="mt-2 text-ink">{bestFor}</p>
            {resortPrice?.liftPassDayGel ? (
              <div className="mt-5 border-t border-line pt-4">
                <p className="text-small text-ink-muted">{t("dayPass")}</p>
                <div className="mt-1"><Price gel={resortPrice.liftPassDayVisitorGel ?? resortPrice.liftPassDayGel} size="lg" /></div>
                {resortPrice.liftPassDayVisitorGel ? (
                  <p className="mt-1 text-small text-ink-muted tabular">{t("residentPass", { price: resortPrice.liftPassDayGel })}</p>
                ) : null}
                {resortPrice.liftPassWeekGel ? (
                  <p className="mt-1 text-small text-ink-muted tabular">{t("weekPass", { price: resortPrice.liftPassWeekGel })}</p>
                ) : null}
                <p className="mt-2 text-small text-ink-muted tabular">{t("priceAsOf", { date: day(resortPrice.asOf) })}</p>
              </div>
            ) : null}
          </aside>
        </div>
      </section>

      {/* Terrain, lifts */}
      {(r.terrain || r.lifts?.length || r.longestRunKm || r.verticalDropM) ? (
        <section className="border-t border-line bg-surface py-12">
          <div className="site-container grid gap-8 md:grid-cols-[1.3fr_1fr]">
            {r.terrain ? (
              <div>
                <h2 className="font-serif text-[24px] leading-[32px]">{t("terrainSplit")}</h2>
                <dl className="mt-4 grid grid-cols-3 gap-3">
                  {r.terrain.beginner !== undefined ? (
                    <TerrainStat label={t("beginner")} value={`${r.terrain.beginner}%`} />
                  ) : null}
                  {r.terrain.intermediate !== undefined ? (
                    <TerrainStat label={t("intermediate")} value={`${r.terrain.intermediate}%`} />
                  ) : null}
                  {r.terrain.advanced !== undefined ? (
                    <TerrainStat label={t("advanced")} value={`${r.terrain.advanced}%`} />
                  ) : null}
                </dl>
                <dl className="mt-4 grid grid-cols-2 gap-3 text-small">
                  {r.longestRunKm ? (
                    <div className="rounded-md border border-line bg-surface-raised p-3">
                      <dt className="text-ink-muted">{t("longestRun")}</dt>
                      <dd className="mt-1 font-serif text-[22px] leading-[28px] tabular">{tr("distance", { km: r.longestRunKm })}</dd>
                    </div>
                  ) : null}
                  {r.verticalDropM ? (
                    <div className="rounded-md border border-line bg-surface-raised p-3">
                      <dt className="text-ink-muted">{t("verticalDrop")}</dt>
                      <dd className="mt-1 font-serif text-[22px] leading-[28px] tabular">{t("metres", { n: r.verticalDropM })}</dd>
                    </div>
                  ) : null}
                </dl>
              </div>
            ) : null}

            {r.lifts && r.lifts.length > 0 ? (
              <div>
                <h2 className="font-serif text-[24px] leading-[32px]">{t("liftsHeading")}</h2>
                <ul className="mt-4 grid gap-2 text-small">
                  {r.lifts.map((lift) => (
                    <li
                      key={lift.name}
                      className="flex items-center justify-between rounded-md border border-line bg-surface-raised p-3"
                    >
                      <span>
                        {lift.name}
                        <span className="ml-2 text-ink-muted">
                          {categoryName(lift.kind, l)}
                        </span>
                      </span>
                      <span className="tabular text-ink-muted">
                        {lift.capacity ? t("perHour", { n: lift.capacity }) : ""}
                        {lift.hours ? ` · ${lift.hours}` : ""}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* Rich info blocks (bestTime, après-ski, gear, nearby) */}
      {infoBlocks.length > 0 ? (
        <section className="site-container py-12">
          <div className="grid gap-4 md:grid-cols-2">
            {infoBlocks.map((b) => (
              <article
                key={b.key}
                className="rounded-xl border border-line bg-surface p-6"
              >
                <p className="text-small text-ink-muted">{b.title}</p>
                <p className="mt-2 text-ink leading-[1.65]">{b.body}</p>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {/* YouTube videos */}
      {videos.length > 0 ? (
        <section className="border-t border-line bg-surface-raised py-12">
          <div className="site-container">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <p className="text-small text-ink-muted">{t("videos")}</p>
                <h2 className="mt-1 font-serif text-[28px] leading-[36px]">{t("videosSubtitle", { name: r.name[l] })}</h2>
              </div>
            </div>
            <ResortVideos videos={videos} locale={l} />
          </div>
        </section>
      ) : null}

      {/* Map + parking */}
      <section className="site-container py-10">
        <div className="grid gap-6 md:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="mb-4 font-serif text-[24px] leading-[32px]">{t("onTheMap")}</h2>
            <ResortMap lat={r.lat} lng={r.lng} label={r.name[l]} />
          </div>
          {r.parkingNote ? (
            <aside className="rounded-lg border border-line bg-surface p-5">
              <p className="text-small text-ink-muted">{t("parking")}</p>
              <p className="mt-2 text-ink">{r.parkingNote[l]}</p>
            </aside>
          ) : (
            <aside className="rounded-lg border border-line bg-surface p-5">
              <p className="text-small text-ink-muted">{t("coordinates")}</p>
              <p className="mt-2 tabular text-ink">{r.lat.toFixed(4)}, {r.lng.toFixed(4)}</p>
              <p className="mt-2 text-small text-ink-muted">{t("pinNote")}</p>
            </aside>
          )}
        </div>
      </section>

      {/* Resort FAQ */}
      <section className="site-container py-12">
        <h2 className="font-serif text-[28px] leading-[36px]">{t("questionsPeopleAsk")}</h2>
        <dl className="mt-6 grid gap-3">
          {faqs.map((f) => (
            <div key={f.q} className="rounded-lg border border-line bg-surface p-5">
              <dt className="font-medium text-ink">{f.q}</dt>
              <dd className="mt-2 text-small text-ink-muted">{f.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Transfers */}
      {resortRoutes.length > 0 ? (
        <section className="border-t border-line bg-surface-raised py-12">
          <div className="site-container">
            <h2 className="mb-6 font-serif text-[28px] leading-[36px]">{t("howToGet", { name: r.name[l] })}</h2>
            <Table>
              <THead>
                <TR>
                  <TH>{t("fromCol")}</TH>
                  <TH align="right">{t("distance")}</TH>
                  <TH align="right">{t("time")}</TH>
                  <TH align="right">{tr("price")}</TH>
                  <TH><span className="sr-only">{t("book")}</span></TH>
                </TR>
              </THead>
              <tbody>
                {resortRoutes.map((rt) => {
                  const from = routeFromPrice(rt);
                  return (
                    <TR key={rt.slug}>
                      <TD>{rt.from[l]}</TD>
                      <TD align="right">{tr("distance", { km: rt.distanceKm })}</TD>
                      <TD align="right">{tr("hours", { h: rt.durationMin / 60 })}</TD>
                      <TD align="right">
                        {from ? (
                          <>
                            <Price gel={from.priceGel} size="sm" />
                            <span className="ml-1 text-small text-ink-muted">
                              {from.perSeat ? t("perSeat") : t("perVehicle")}
                            </span>
                          </>
                        ) : "—"}
                      </TD>
                      <TD align="right">
                        <Link href={`/transfers/${rt.slug}` as never} className="text-small text-link hover:underline">
                          {t("book")}
                        </Link>
                      </TD>
                    </TR>
                  );
                })}
              </tbody>
            </Table>
          </div>
        </section>
      ) : null}

      {/* Places */}
      {resortPlaces.length > 0 ? (
        <section className="site-container py-12">
          <h2 className="mb-6 font-serif text-[28px] leading-[36px]">{t("thingsToDo", { name: r.name[l] })}</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {resortPlaces.slice(0, 3).map((p) => (
              <Link key={p.slug} href={`/things-to-do/${r.slug}/${p.slug}` as never} className="group">
                <Card interactive className="h-full">
                  <p className="text-small text-ink-muted">{categoryName(p.category, l)}</p>
                  <h3 className="mt-1 font-serif text-[20px] leading-[28px] group-hover:text-primary">{p.name[l]}</h3>
                  <p className="mt-2 line-clamp-2 text-small text-ink-muted">{p.description[l]}</p>
                  {p.priceFromGel ? <div className="mt-4"><Price gel={p.priceFromGel} from /></div> : null}
                </Card>
              </Link>
            ))}
          </div>
          <div className="mt-4">
            <LinkButton href={`/things-to-do/${r.slug}`} variant="ghost" size="sm">
              {t("moreThingsToDo", { name: r.name[l] })}
            </LinkButton>
          </div>
        </section>
      ) : null}

      {/* Events */}
      {resortEvents.length > 0 ? (
        <section className="border-t border-line bg-surface-raised py-12">
          <div className="site-container">
            <h2 className="mb-6 font-serif text-[28px] leading-[36px]">{t("upcoming", { name: r.name[l] })}</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {resortEvents.map((e) => (
                <Link key={e.slug} href={`/events/${e.slug}` as never} className="group">
                  <Card interactive className="h-full">
                    <p className="text-small text-ink-muted tabular">
                      {fmt.dateTime(new Date(e.startsAt), { day: "numeric", month: "long", weekday: "short" })}
                    </p>
                    <h3 className="mt-1 font-serif text-[20px] leading-[28px] group-hover:text-primary">{e.title[l]}</h3>
                    <p className="mt-2 line-clamp-2 text-small text-ink-muted">{e.body[l]}</p>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* News about the resort — with covers */}
      {resortArticles.length > 0 ? (
        <section className="site-container py-12">
          <h2 className="mb-6 font-serif text-[28px] leading-[36px]">{t("fromNews")}</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {resortArticles.slice(0, 6).map((a) => (
              <Link key={a.slug} href={`/${a.template === "qa" ? "answers" : "journal"}/${a.slug}` as never} className="group">
                <Card interactive className="flex h-full flex-col overflow-hidden !p-0">
                  {a.cover ? (
                    <div className="relative aspect-[16/9] w-full overflow-hidden">
                      <Photo
                        src={a.cover}
                        alt={a.title[l]}
                        fill
                        quality={60}
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    </div>
                  ) : null}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center gap-2 text-small">
                      <span className="text-ink-muted">{categoryName(a.category, l)}</span>
                      {a.isAlert ? <StatusPill status="closed" label={t("alert")} /> : null}
                      <span className="ml-auto tabular text-ink-muted">
                        {fmt.dateTime(new Date(a.publishedAt), { day: "numeric", month: "short" })}
                      </span>
                    </div>
                    <h3 className="mt-2 font-serif text-[20px] leading-[28px] group-hover:text-primary">{a.title[l]}</h3>
                    <p className="mt-2 line-clamp-3 flex-1 text-small leading-[1.5] text-ink-muted">{a.excerpt[l]}</p>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* Related */}
      <RelatedStrip items={await relatedForResort(r.slug, l)} title={t("more", { name: r.name[l] })} />

      {/* CTA */}
      <section className="border-y border-line bg-glacier text-snow">
        <div className="site-container flex flex-col items-start justify-between gap-6 py-10 md:flex-row md:items-center">
          <div>
            <p className="text-small text-dawn-soft">{t("readyKicker")}</p>
            <h2 className="mt-1 font-serif text-[28px] leading-[36px]">{t("readyTitle", { name: r.name[l] })}</h2>
          </div>
          <LinkButton href="/transfers" variant="cta" size="lg" arrow>
            {t("bookTransfer")}
          </LinkButton>
        </div>
      </section>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-small text-white/75">{label}</div>
      <div className="mt-0.5 font-serif text-[20px] leading-[28px] tabular text-snow">{value}</div>
    </div>
  );
}

function TerrainStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-line bg-surface-raised p-3">
      <dt className="text-small text-ink-muted">{label}</dt>
      <dd className="mt-1 font-serif text-[20px] leading-[26px] tabular">{value}</dd>
    </div>
  );
}
