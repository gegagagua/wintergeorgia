import { hasStartTime } from "@/lib/dates";
import { regionName } from "@/lib/section-names";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Price } from "@/components/ui/price";
import { LinkButton } from "@/components/ui/button";
import { getEvents } from "@/lib/content";
import { findResort } from "@/content/resorts";
import { getRoute } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbLd, eventLd } from "@/lib/jsonld";
import { routeFromPrice, sortedVehicleClasses } from "@/lib/route-pricing";
import { Table, THead, TR, TH, TD } from "@/components/ui/table";
import { resortImages } from "@/lib/images";
import type { Locale } from "@/i18n/routing";

const LABELS = {
  en: { ticket: "Ticket", ask: "See the organiser's page for details", open: "Open the organiser's page", calendar: "Add to calendar (.ics)", way: "Getting there", book: "Book this transfer", any: "Book a transfer", to: "Transfer to", from: "From", km: "km", h: "h", seat: "/seat", car: "/vehicle", cls: "Car", pax: "Passengers", price: "Price", go: "Continue to booking" },
  ru: { ticket: "Билет", ask: "Подробности на странице организатора", open: "Страница организатора", calendar: "Добавить в календарь (.ics)", way: "Как добраться", book: "Заказать трансфер", any: "Заказать трансфер", to: "Трансфер:", from: "От", km: "км", h: "ч", seat: "/место", car: "/машина", cls: "Машина", pax: "Пассажиры", price: "Цена", go: "Перейти к бронированию" },
  ka: { ticket: "ბილეთი", ask: "დეტალები ორგანიზატორის გვერდზეა", open: "ორგანიზატორის გვერდი", calendar: "კალენდარში დამატება (.ics)", way: "როგორ მივიდეთ", book: "ტრანსფერის დაჯავშნა", any: "ტრანსფერის დაჯავშნა", to: "ტრანსფერი:", from: "ფასი იწყება", km: "კმ", h: "სთ", seat: "/ადგილი", car: "/მანქანა", cls: "მანქანა", pax: "მგზავრები", price: "ფასი", go: "დაჯავშნაზე გადასვლა" },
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
      <div className="site-container py-10 md:py-14">
        <Breadcrumb items={[
          { name: "Home", path: "/" },
          { name: "Events", path: "/events" },
          { name: e.title[l] },
        ]} />

        <div className="grid gap-8 md:grid-cols-[1.5fr_1fr]">
          <div>
            <p className="text-small tabular text-link">
              {fmt.dateTime(new Date(e.startsAt), { weekday: "long", day: "numeric", month: "long", year: "numeric", ...(hasStartTime(e.startsAt) ? { hour: "2-digit", minute: "2-digit" } : {}), timeZone: "Asia/Tbilisi" })}
              {e.endsAt ? ` – ${fmt.dateTime(new Date(e.endsAt), hasStartTime(e.startsAt) ? { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Tbilisi" } : { day: "numeric", month: "long", timeZone: "Asia/Tbilisi" })}` : ""}
            </p>
            <h1 className="mt-1 font-serif text-[40px] leading-[48px] md:text-[52px] md:leading-[60px]">{e.title[l]}</h1>
            <p className="mt-4 text-ink">{e.body[l]}</p>
            {r ? (
              <p className="mt-4 text-small text-ink-muted">{r.name[l]} · {regionName(r.region, l)}</p>
            ) : null}
          </div>

          <aside className="space-y-4">
            <div className="rounded-lg border border-line bg-surface-raised p-5">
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

            {transferRoute ? (
              <div className="rounded-lg border border-line bg-surface p-5">
                <p className="text-small text-ink-muted">{label.way}</p>
                <p className="mt-1 text-ink">{transferRoute.from[l]} → {transferRoute.to[l]}</p>
                <p className="mt-2 text-small text-ink-muted">
                  {transferRoute.distanceKm} {label.km} · ~{Math.round(transferRoute.durationMin / 15) * 15 / 60} {label.h}
                </p>
                <div className="mt-4">
                  <LinkButton href={`/transfers/${transferRoute.slug}`} variant="cta" className="w-full justify-center">
                    {label.book}
                  </LinkButton>
                </div>
              </div>
            ) : (
              <LinkButton href="/transfers" variant="cta" className="w-full justify-center">{label.any}</LinkButton>
            )}
          </aside>
        </div>

        {transferRoute ? (() => {
          const from = routeFromPrice(transferRoute);
          const ordered = sortedVehicleClasses(transferRoute);
          return (
            <section className="mt-12 rounded-lg border border-line bg-surface-raised p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <div>
                  <p className="text-small text-ink-muted">{label.to} {r?.name[l] ?? e.resort}</p>
                  <h2 className="mt-1 font-serif text-[24px] leading-[32px]">
                    {transferRoute.from[l]} → {transferRoute.to[l]}
                  </h2>
                </div>
                {from ? (
                  <div className="text-right">
                    <p className="text-small text-ink-muted">{label.from}</p>
                    <p className="font-serif text-[28px] leading-[32px] tabular text-ink">
                      {from.priceGel} ₾
                      <span className="ml-1 text-small font-sans text-ink-muted">
                        {from.perSeat ? label.seat : label.car}
                      </span>
                    </p>
                  </div>
                ) : null}
              </div>
              <div className="mt-5 overflow-hidden rounded-md border border-line bg-surface">
                <Table>
                  <THead>
                    <TR>
                      <TH>{label.cls}</TH>
                      <TH align="right">{label.pax}</TH>
                      <TH align="right">{label.price}</TH>
                    </TR>
                  </THead>
                  <tbody>
                    {ordered.map(([vc, meta]) => (
                      <TR key={vc}>
                        <TD>{tv(vc)}</TD>
                        <TD align="right">{meta.maxPax}</TD>
                        <TD align="right">
                          {meta.priceGel} ₾{vc === "shared" ? label.seat : ""}
                        </TD>
                      </TR>
                    ))}
                  </tbody>
                </Table>
              </div>
              <div className="mt-5">
                <LinkButton href={`/transfers/${transferRoute.slug}`} variant="cta">
                  {label.go}
                </LinkButton>
              </div>
            </section>
          );
        })() : null}
      </div>
    </>
  );
}
