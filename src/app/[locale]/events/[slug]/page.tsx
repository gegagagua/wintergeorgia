import { usd } from "@/lib/money";
import { hasStartTime } from "@/lib/dates";
import { regionName } from "@/lib/section-names";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { Price } from "@/components/ui/price";
import { LinkButton } from "@/components/ui/button";
import { getEvents, getUpcomingEvents } from "@/lib/content";
import { findResort } from "@/content/resorts";
import { getRoute } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbLd, eventLd } from "@/lib/jsonld";
import { sortedVehicleClasses } from "@/lib/route-pricing";
import { Table, THead, TR, TH, TD } from "@/components/ui/table";
import { resortImages } from "@/lib/images";
import { PageHero } from "@/components/page-hero";
import { NextStep } from "@/components/next-step";
import { Photo } from "@/components/photo";
import { Slider } from "@/components/slider";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

const LABELS = {
  en: { ticket: "Ticket", ask: "See the organiser's page for details", open: "Open the organiser's page", calendar: "Add to calendar (.ics)", book: "Book this transfer", any: "Book a transfer", km: "km", h: "h", seat: "/seat", car: "/vehicle", cls: "Car", pax: "Passengers", price: "Price", },
  ru: { ticket: "Билет", ask: "Подробности на странице организатора", open: "Страница организатора", calendar: "Добавить в календарь (.ics)", book: "Заказать трансфер", any: "Заказать трансфер", km: "км", h: "ч", seat: "/место", car: "/машина", cls: "Машина", pax: "Пассажиры", price: "Цена", },
  ka: { ticket: "ბილეთი", ask: "დეტალები ორგანიზატორის გვერდზეა", open: "ორგანიზატორის გვერდი", calendar: "კალენდარში დამატება (.ics)", book: "ტრანსფერის დაჯავშნა", any: "ტრანსფერის დაჯავშნა", km: "კმ", h: "სთ", seat: "/ადგილი", car: "/მანქანა", cls: "მანქანა", pax: "მგზავრები", price: "ფასი", },
} as const;

export async function generateStaticParams() {
  return (await getEvents()).map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const l = locale as Locale;
  const e = (await getEvents()).find((x) => x.slug === slug);
  if (!e) return {};
  return pageMetadata({
    locale: l,
    path: `/events/${slug}`,
    title: e.title[l],
    description: e.body[l].slice(0, 160),
    ogTitle: e.title[l],
  });
}

export default async function EventPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const l = locale as Locale;
  setRequestLocale(l);
  const fmt = await getFormatter();
  const e = (await getEvents()).find((x) => x.slug === slug);
  if (!e) notFound();
  const label = LABELS[l];
  const tv = await getTranslations("quickBook");
  const r = findResort(e.resort);
  const transferRoute = e.transferRoute ? await getRoute(e.transferRoute) : undefined;

  const t = await getTranslations("pages");
  const th = await getTranslations("home");
  const others = (await getUpcomingEvents()).filter((x) => x.slug !== e.slug).slice(0, 8);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            breadcrumbLd(l, [
              { name: "Home", path: "/" },
              { name: "Events", path: "/events" },
              { name: e.title[l], path: `/events/${e.slug}` },
            ]),
            eventLd({
              locale: l,
              slug: e.slug,
              name: e.title[l],
              description: e.body[l],
              startsAt: e.startsAt,
              endsAt: e.endsAt,
              placeName: r?.name.en ?? e.resort,
              addressLocality: r?.name.en ?? e.resort,
              priceGel: e.ticketPriceGel,
              ticketUrl: e.ticketUrl,
              image: resortImages[e.resort].src,
            }),
          ]),
        }}
      />
      <PageHero
        view={e.resort}
        locale={l}
        size="detail"
        crumbs={[{ name: "Home", path: "/" }, { name: "Events", path: "/events" }, { name: e.title[l] }]}
        lead={
          <span className="tabular">
              {fmt.dateTime(new Date(e.startsAt), { weekday: "long", day: "numeric", month: "long", year: "numeric", ...(hasStartTime(e.startsAt) ? { hour: "2-digit", minute: "2-digit" } : {}), timeZone: "Asia/Tbilisi" })}
              {e.endsAt ? ` – ${fmt.dateTime(new Date(e.endsAt), hasStartTime(e.startsAt) ? { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Tbilisi" } : { day: "numeric", month: "long", timeZone: "Asia/Tbilisi" })}` : ""}
          </span>
        }
        title={e.title[l]}
      >
        {r ? <p>{r.name[l]}, {regionName(r.region, l)}</p> : null}
      </PageHero>

      <div className="site-container grid items-start gap-8 py-10 md:py-12 lg:grid-cols-[1fr_360px]">
        <div>
          <p className="max-w-[680px] text-[18px] leading-[1.65] text-ink">{e.body[l]}</p>
          <div className="gw-pan-y relative mt-8 aspect-[4/3] overflow-hidden rounded-lg bg-glacier md:aspect-[2/1]">
            <Photo src={resortImages[e.resort].src} alt={resortImages[e.resort].alt} fill quality={60} sizes="(max-width: 1024px) 110vw, 900px" className="object-cover" />
          </div>
        </div>
          <aside className="space-y-4 lg:sticky lg:top-[96px]">
            <div className="rounded-lg border border-line bg-surface p-5">
              <p className="text-small text-ink-muted">{label.ticket}</p>
              {e.ticketPriceGel ? <div className="mt-1"><Price gel={e.ticketPriceGel} size="lg" /></div> : <p className="mt-1 text-ink">{label.ask}</p>}
              {e.ticketUrl ? (
                <a href={e.ticketUrl} target="_blank" rel="noopener nofollow" className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-sm bg-primary px-5 font-medium text-white hover:bg-primary-hover">
                  {label.open}
                </a>
              ) : null}
              <a href={`/api/events/${e.slug}/ical`} className="mt-3 inline-flex w-full items-center justify-center rounded-sm border border-line px-5 py-2 text-small text-ink hover:border-primary-hover">
                {label.calendar}
              </a>
            </div>

            {transferRoute ? null : <LinkButton href="/transfers" variant="cta" className="w-full justify-center">{label.any}</LinkButton>}
          </aside>
      </div>

      {transferRoute ? (
        <section className="border-t border-line bg-surface-raised py-12">
          <div className="site-container grid items-start gap-6 lg:grid-cols-[1fr_1.3fr] lg:gap-10">
            <div>
              <h2 className="font-serif text-[28px] leading-[36px] md:text-[36px] md:leading-[46px]">{transferRoute.from[l]} → {transferRoute.to[l]}</h2>
              <p className="tabular mt-3 text-ink-muted">
                {transferRoute.distanceKm} {label.km}, ~{(Math.round(transferRoute.durationMin / 15) * 15) / 60} {label.h}
              </p>
              <div className="mt-6">
                <LinkButton href={`/transfers/${transferRoute.slug}`} variant="cta" arrow>{label.book}</LinkButton>
              </div>
            </div>
            <div className="overflow-hidden rounded-lg border border-line bg-surface">
                <Table>
                  <THead>
                    <TR>
                      <TH>{label.cls}</TH>
                      <TH align="right">{label.pax}</TH>
                      <TH align="right">{label.price}</TH>
                    </TR>
                  </THead>
                  <tbody>
                    {sortedVehicleClasses(transferRoute).map(([vc, meta]) => (
                      <TR key={vc}>
                        <TD>{tv(vc)}</TD>
                        <TD align="right">{meta.maxPax}</TD>
                        <TD align="right">
                          {usd(meta.priceUsd)}{vc === "shared" ? label.seat : ""}
                        </TD>
                      </TR>
                    ))}
                  </tbody>
                </Table>
            </div>
          </div>
        </section>
      ) : null}

      {others.length > 0 ? (
        <section className="overflow-hidden border-t border-line py-12">
          <Slider title={t("moreEvents")} labels={{ prev: th("prev"), next: th("next") }}>
            {others.map((x) => (
              <li key={x.slug} className="w-[78vw] max-w-[340px]">
                <Link href={`/events/${x.slug}` as never} data-tilt className="group flex h-full min-h-[220px] flex-col rounded-lg border border-line bg-surface p-5 transition-colors duration-150 hover:border-primary">
                  <span data-near className="flex items-end gap-3">
                    <span className="tabular font-serif text-[56px] font-semibold leading-[56px]">{fmt.dateTime(new Date(x.startsAt), { day: "numeric", timeZone: "Asia/Tbilisi" })}</span>
                    <span className="pb-1">{fmt.dateTime(new Date(x.startsAt), { month: "long", timeZone: "Asia/Tbilisi" })}</span>
                  </span>
                  <span className="mt-auto block pt-5 font-serif text-[20px] font-semibold leading-[28px] group-hover:text-primary">{x.title[l]}</span>
                </Link>
              </li>
            ))}
          </Slider>
        </section>
      ) : null}
      {transferRoute ? null : <NextStep />}
    </>
  );
}
