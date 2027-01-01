import { usd } from "@/lib/money";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { StatusPill } from "@/components/ui/status-pill";
import { Price } from "@/components/ui/price";
import { Table, THead, TR, TH, TD } from "@/components/ui/table";
import { ContactBlock } from "@/components/contact-block";
import { BookingForm } from "@/components/booking-form";
import { LinkButton } from "@/components/ui/button";
import { PaymentTrustRow } from "@/components/payment-trust-row";
import { RelatedStrip } from "@/components/related-strip";
import { relatedForRoute } from "@/lib/related";
import { SeatAlertForm } from "@/components/seat-alert-form";
import { getRoute, getRoutes } from "@/lib/catalog";
import { getRoads } from "@/lib/conditions";
import { RESTRICTION_KEY } from "@/lib/restrictions";
import { resorts } from "@/content/resorts";
import { getResort } from "@/lib/content";
import { Relief } from "@/components/relief";
import { ResortMap } from "@/components/resort-map";
import { driversForRoute } from "@/content/drivers";
import { Link } from "@/i18n/navigation";
import { Photo } from "@/components/photo";
import { clip, pageMetadata } from "@/lib/metadata";
import { breadcrumbLd, faqLd, productWithOfferLd } from "@/lib/jsonld";
import { routeFromPrice, sortedVehicleClasses } from "@/lib/route-pricing";
import { faqsForRoute } from "@/content/route-faqs";
import { routeImages } from "@/lib/images";
import type { Locale } from "@/i18n/routing";

export async function generateStaticParams() {
  return (await getRoutes()).map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const l = locale as Locale;
  const r = await getRoute(slug);
  if (!r) return {};
  const t = await getTranslations({ locale: l, namespace: "route" });
  const from = routeFromPrice(r);
  const title = t("metaTitle", { from: r.from[l], to: r.to[l] });
  return pageMetadata({
    locale: l,
    path: `/transfers/${slug}`,
    title: from ? t(from.perSeat ? "metaFromSeat" : "metaFrom", { title, price: from.priceUsd }) : title,
    description: r.description[l],
    ogTitle: `${r.from[l]} → ${r.to[l]}`,
  });
}

export default async function RoutePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const l = locale as Locale;
  setRequestLocale(l);
  const r = await getRoute(slug);
  if (!r) notFound();
  const resort = r.toResort ? await getResort(r.toResort) : undefined;

  const [tc, ts, t, tq] = await Promise.all([
    getTranslations("conditions"),
    getTranslations("status"),
    getTranslations("route"),
    getTranslations("quickBook"),
  ]);
  const road = r.toResort ? (await getRoads()).find((x) => x.serves.includes(r.toResort!)) : undefined;
  const fromPrice = routeFromPrice(r);
  const orderedPrices = sortedVehicleClasses(r);
  const routeDrivers = driversForRoute(r.slug).slice(0, 4);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            breadcrumbLd(l, [
              { name: "Home", path: "/" },
              { name: "Transfers", path: "/transfers" },
              { name: `${r.from[l]} → ${r.to[l]}`, path: `/transfers/${r.slug}` },
            ]),
            ...(fromPrice
              ? [
                  productWithOfferLd({
                    locale: l,
                    slug: r.slug,
                    name: t("metaTitle", { from: r.from[l], to: r.to[l] }),
                    description: r.description[l],
                    image: routeImages[r.slug]?.src ?? "/icon-512.png",
                    priceUsd: fromPrice.priceUsd,
                  }),
                ]
              : []),
            faqLd(faqsForRoute(r).map((f) => ({ q: f.q[l], a: f.a[l] }))),
          ]),
        }}
      />

      <section data-hero className="relative -mt-[102px] overflow-hidden bg-glacier pt-[102px] text-snow">
        {r.toResort ? (
          <Relief view={r.toResort} locale={l} />
        ) : routeImages[r.slug] ? (
          <div className="gw-pan-y absolute inset-0 opacity-30">
            <Photo src={routeImages[r.slug].src} alt="" fill priority quality={60} sizes="100vw" className="object-cover" />
          </div>
        ) : null}
        <div className="site-container relative flex flex-col gap-6 pb-6 pt-6 md:min-h-[600px] md:pb-8 md:pt-8">
          <Breadcrumb tone="dark" items={[
            { name: "Home", path: "/" },
            { name: "Transfers", path: "/transfers" },
            { name: `${r.from[l]} → ${r.to[l]}` },
          ]} />
          <div className="max-w-[560px]">
            <h1 className="font-serif text-[36px] leading-[44px] md:text-[56px] md:leading-[64px] md:[&:lang(ka)]:text-[44px] md:[&:lang(ka)]:leading-[56px]">
              {r.from[l]} → {r.to[l]}
            </h1>
            <p className="mt-4 text-white/90">{r.description[l]}</p>
          </div>
          <div className="mt-[180px] rounded-lg bg-night/95 p-5 md:mt-auto">
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <dl className="grid grid-cols-2 gap-x-7 gap-y-4 md:flex">
                <div className="col-span-2">
                  <dt className="text-small text-white/80">{t("price")}</dt>
                  <dd className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                    {fromPrice ? (
                      <>
                        <Price usd={fromPrice.priceUsd} size="lg" />
                        <span className="text-small text-white/90">
                          {fromPrice.perSeat ? t("perSeat") : t("perVehicleUpTo", { n: fromPrice.maxPax })}
                        </span>
                      </>
                    ) : null}
                  </dd>
                </div>
                <div>
                  <dt className="text-small text-white/80">{t("distanceLabel")}</dt>
                  <dd className="tabular mt-1 font-serif text-[22px] leading-[30px]">{t("distance", { km: r.distanceKm })}</dd>
                </div>
                <div>
                  <dt className="text-small text-white/80">{t("timeLabel")}</dt>
                  <dd className="tabular mt-1 font-serif text-[22px] leading-[30px]">{t("hours", { h: r.durationMin / 60 })}</dd>
                </div>
              </dl>
              <a href="#book" className="inline-flex min-h-[48px] items-center justify-center rounded-md bg-accent px-5 text-[15px] font-semibold leading-[20px] text-night transition-colors duration-150 hover:bg-dawn-soft">
                {t("book")}
              </a>
            </div>
            <p className="mt-3 text-small text-white/85">
              {t("fixed")}{r.requires4x4 ? ` ${t("winter4x4")}` : ""}{r.isScheduled ? ` ${t("shuttle")}.` : ""}
            </p>
          </div>
        </div>
      </section>

      <section id="book" className="site-container scroll-mt-[110px] py-12">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="font-serif text-[28px] leading-[36px]">{t("book")}</h2>
            <p className="mt-2 text-small text-ink-muted">{t("bookNote")}</p>
            <div className="mt-6">
              <BookingForm route={r} />
            </div>
            <div className="mt-6">
              <PaymentTrustRow locale={l} />
            </div>
          </div>

          <aside className="space-y-6">
            <ContactBlock locale={l} />
            <div className="rounded-lg border border-line bg-surface-raised p-5">
              <p className="text-small text-ink-muted">{t("byClass")}</p>
              <div className="mt-3">
                <Table>
                  <THead><TR><TH>{t("vehicle")}</TH><TH align="right">{t("maxPax")}</TH><TH align="right">{t("price")}</TH></TR></THead>
                  <tbody>
                    {orderedPrices.map(([vc, meta]) => (
                      <TR key={vc}>
                        <TD>{tq(vc)}</TD>
                        <TD align="right">{meta.maxPax}</TD>
                        <TD align="right">
                          {usd(meta.priceUsd)}{vc === "shared" ? `, ${t("seat")}` : ""}
                        </TD>
                      </TR>
                    ))}
                  </tbody>
                </Table>
              </div>
            </div>

            {resort ? (
              <div className="rounded-lg border border-line bg-surface p-5">
                <p className="text-small text-ink-muted">{t("destination")}</p>
                <h3 className="mt-1 font-serif text-[20px] leading-[28px]">{resort.name[l]}</h3>
                <p className="mt-2 text-small text-ink-muted">{clip(resort.description[l])}</p>
                <div className="mt-4">
                  <LinkButton href={`/resorts/${resort.slug}`} variant="outline" size="sm">{t("resortGuide")}</LinkButton>
                </div>
              </div>
            ) : null}

            {r.isScheduled ? (
              <div className="rounded-lg border border-line bg-surface p-5">
                <p className="text-small text-ink-muted">{t("seatAlert")}</p>
                <p className="mt-1 text-small text-ink-muted">
                  {t("seatAlertBody")}
                </p>
                <div className="mt-3">
                  <SeatAlertForm routeSlug={r.slug} />
                </div>
              </div>
            ) : null}

            {routeDrivers.length > 0 ? (
              <div className="rounded-lg border border-line bg-surface p-5">
                <p className="text-small text-ink-muted">{t("drivers")}</p>
                <ul className="mt-3 grid gap-3">
                  {routeDrivers.map((d) => (
                    <li key={d.slug}>
                      <Link
                        href={`/drivers/${d.slug}` as never}
                        className="flex items-center gap-3 hover:text-primary"
                      >
                        {d.photo ? (
                          <span className="relative inline-block h-10 w-10 shrink-0 overflow-hidden rounded-full border border-line">
                            <Photo src={d.photo} alt={d.firstName} fill sizes="40px" className="object-cover" />
                          </span>
                        ) : (
                          <span className="inline-block h-10 w-10 shrink-0 rounded-full border border-line bg-surface-raised" />
                        )}
                        <span>
                          <span className="block">{d.firstName}</span>
                          <span className="block text-small text-ink-muted tabular">
                            {d.vehicle.make} {d.vehicle.model} · {d.vehicle.plate}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {road ? (
              <div className="rounded-lg border border-line bg-surface p-5">
                <p className="text-small text-ink-muted">{tc("road")}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {road.report ? <StatusPill status={road.report.status} label={ts(road.report.status)} /> : null}
                  <span className="text-small text-ink-muted">{road.name[l]}</span>
                </div>
                <p className="mt-2 text-small text-ink-muted">
                  {road.report ? tc(RESTRICTION_KEY[road.report.restriction]) : tc("roadEmpty")}
                </p>
                <div className="mt-4">
                  <LinkButton href="/road-status" variant="outline" size="sm">{tc("road")}</LinkButton>
                </div>
              </div>
            ) : null}
          </aside>
        </div>
      </section>

      {r.schedule && r.schedule.length > 0 ? (
        <section className="border-t border-line">
          <div className="site-container py-12">
            <h2 className="font-serif text-[28px] leading-[36px]">{t("schedule")}</h2>
            <p className="mt-2 text-small text-ink-muted">
              {t("scheduleBody")}
            </p>
            <div className="mt-5 overflow-hidden rounded-lg border border-line">
              <Table>
                <THead>
                  <TR>
                    <TH>{t("departs")}</TH>
                    <TH>{t("returns")}</TH>
                    <TH>{t("runs")}</TH>
                    <TH align="right">{t("price")}</TH>
                  </TR>
                </THead>
                <tbody>
                  {r.schedule.map((row, i) => (
                    <TR key={i}>
                      <TD className="tabular">{row.departTime}</TD>
                      <TD className="tabular">{row.returnTime ?? "—"}</TD>
                      <TD>{row.runsDaily ? t("daily") : row.note?.[l] ?? t("onDemand")}</TD>
                      <TD align="right" className="tabular">
                        {r.prices.shared ? `${usd(r.prices.shared.priceUsd)}` : "—"}
                      </TD>
                    </TR>
                  ))}
                </tbody>
              </Table>
            </div>
          </div>
        </section>
      ) : null}

      {/* Winter road paragraph + map */}
      <section className="border-t border-line bg-surface">
        <div className="site-container py-12 grid gap-6 md:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="font-serif text-[28px] leading-[36px]">{t("winterRoad")}</h2>
            <p className="mt-3 text-small text-ink-muted">
              {t("winterFacts", { km: r.distanceKm, h: r.durationMin / 60 })}
              {r.requires4x4 ? ` ${t("winter4x4")}` : ""}
            </p>
          </div>
          <div>
            {(() => {
              const r2 = r.toResort ? resorts.find((x) => x.slug === r.toResort) : undefined;
              return r2 ? (
                <ResortMap lat={r2.lat} lng={r2.lng} label={`${r.from[l]} → ${r.to[l]}`} zoom={9} />
              ) : null;
            })()}
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-surface-raised">
        <div className="site-container py-14">
          <h2 className="font-serif text-[28px] leading-[36px]">{t("faq")}</h2>
          <dl className="mt-6 grid gap-3 md:grid-cols-2">
            {faqsForRoute(r).map((f, i) => (
              <div key={i} className="rounded-lg border border-line bg-surface p-5">
                <dt className="font-medium text-ink">{f.q[l]}</dt>
                <dd className="mt-2 text-small text-ink-muted">{f.a[l]}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <RelatedStrip items={await relatedForRoute(r.slug, l)} title={t("related")} />
    </>
  );
}
