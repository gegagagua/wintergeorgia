import { hasStartTime } from "@/lib/dates";
import type { Metadata } from "next";
import { setRequestLocale, getFormatter, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { LinkButton } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { EventFilters } from "@/components/event-filters";
import { EventMonth } from "@/components/event-month";
import { getUpcomingEvents } from "@/lib/content";
import { findResort, resorts } from "@/content/resorts";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbLd } from "@/lib/jsonld";
import { PageHero } from "@/components/page-hero";
import { NextStep } from "@/components/next-step";
import { Photo } from "@/components/photo";
import { TiltGrid } from "@/components/tilt-grid";
import { resortImages } from "@/lib/images";
import { categoryName } from "@/lib/section-names";
import type { EventItem } from "@/content/types";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const l = locale as Locale;
  const t = {
    en: { title: "Events in Georgia's ski season", desc: "Season openings, competitions, festivals, New Year parties and family events at every Georgian resort. Filter by resort, category or month." },
    ru: { title: "События горнолыжного сезона Грузии", desc: "Открытие сезона, соревнования, фестивали, новогодние вечеринки и семейные события на каждом курорте. Фильтры по курорту, категории и месяцу." },
    ka: { title: "საქართველოს სათხილამურო სეზონის ღონისძიებები", desc: "სეზონის გახსნა, შეჯიბრებები, ფესტივალები, საახალწლო ღონისძიებები და საოჯახო შეხვედრები ყველა კურორტზე. ფილტრები კურორტის, კატეგორიის და თვის მიხედვით." },
  }[l];
  return pageMetadata({ locale: l, path: "/events", title: t.title, description: t.desc });
}

export default async function EventsIndex({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  const l = locale as Locale;
  setRequestLocale(l);
  const fmt = await getFormatter();
  const t = await getTranslations("pages");
  const sp = await searchParams;

  const resort = str(sp.resort) ?? "all";
  const category = str(sp.category) ?? "all";
  const view = str(sp.view) ?? "list";

  let filtered = await getUpcomingEvents();
  if (resort !== "all") filtered = filtered.filter((e) => e.resort === resort);
  if (category !== "all") filtered = filtered.filter((e) => e.category === category);

  const tz = "Asia/Tbilisi";
  const day = (e: EventItem) => fmt.dateTime(new Date(e.startsAt), { day: "numeric", timeZone: tz });
  const when = (e: EventItem) =>
    fmt.dateTime(new Date(e.startsAt), { weekday: "long", ...(hasStartTime(e.startsAt) ? { hour: "2-digit", minute: "2-digit" } : {}), timeZone: tz });
  const next = filtered[0];
  const months = new Map<string, EventItem[]>();
  for (const e of filtered.slice(1)) {
    const key = fmt.dateTime(new Date(e.startsAt), { month: "long", year: "numeric", timeZone: tz });
    months.set(key, [...(months.get(key) ?? []), e]);
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbLd(l, [{ name: "Home", path: "/" }, { name: "Events", path: "/events" }])),
        }}
      />
      <PageHero view="bakuriani" locale={l} crumbs={[{ name: "Home", path: "/" }, { name: "Events" }]} title={t("eventsTitle")}>
        <LinkButton href="/events/submit" variant="outline" tone="dark">{t("submitEvent")}</LinkButton>
      </PageHero>

      <div className="site-container py-10 md:py-12">
        <EventFilters
          current={{ resort, category, view }}
          resorts={resorts.map((r) => ({ slug: r.slug, name: r.name[l] }))}
        />

        {!next ? (
          <EmptyState title={t("noMatches")} description={t("noEventsBody")} />
        ) : view === "month" ? (
          <EventMonth events={filtered} locale={l} />
        ) : (
          <>
            <TiltGrid>
              <li>
                <Link href={`/events/${next.slug}` as never} data-tilt className="group grid overflow-hidden rounded-lg border border-line bg-surface transition-colors duration-150 hover:border-primary md:grid-cols-[1.2fr_1fr]">
                  <span className="gw-pan-y relative block h-[220px] overflow-hidden bg-glacier md:h-auto md:min-h-[400px]">
                    <Photo src={resortImages[next.resort].src} alt="" fill quality={60} sizes="(max-width: 768px) 110vw, 760px" className="object-cover" />
                  </span>
                  <span className="flex flex-col p-5 md:p-6">
                    <span className="text-small text-ink-muted">{t("nextEvent")}</span>
                    <span data-near className="mt-3 flex items-end gap-3">
                      <span className="tabular font-serif text-[72px] font-semibold leading-[72px]">{day(next)}</span>
                      <span className="pb-1 text-small text-ink-muted">
                        <span className="block text-[17px] leading-[24px] text-ink">{fmt.dateTime(new Date(next.startsAt), { month: "long", timeZone: tz })}</span>
                        <span className="tabular">{when(next)}</span>
                      </span>
                    </span>
                    <span className="mt-6 block font-serif text-[24px] font-semibold leading-[32px] group-hover:text-primary">{next.title[l]}</span>
                    <span className="mt-2 line-clamp-4 text-ink-muted">{next.body[l]}</span>
                    <span className="mt-auto block pt-5 text-small">{findResort(next.resort)?.name[l]}</span>
                  </span>
                </Link>
              </li>
            </TiltGrid>

            {[...months].map(([month, list]) => (
              <section key={month} className="mt-10 grid gap-x-8 gap-y-3 md:mt-12 lg:grid-cols-[260px_1fr]">
                <h2 className="self-start font-serif text-[28px] leading-[36px] lg:sticky lg:top-[96px]">{month}</h2>
                <ul className="border-t border-line">
                  {list.map((e) => (
                    <li key={e.slug} className="border-b border-line">
                      <Link href={`/events/${e.slug}` as never} className="group grid grid-cols-[64px_1fr] gap-x-4 py-5 md:grid-cols-[96px_1fr_180px] md:gap-x-6">
                        <span className="tabular font-serif text-[44px] font-semibold leading-[44px] transition-colors duration-150 group-hover:text-primary md:text-[60px] md:leading-[56px]">{day(e)}</span>
                        <span>
                          <span className="block font-serif text-[20px] font-semibold leading-[28px] group-hover:text-primary">{e.title[l]}</span>
                          <span className="mt-1 line-clamp-2 text-small text-ink-muted">{e.body[l]}</span>
                        </span>
                        <span className="col-start-2 mt-2 flex flex-wrap gap-x-4 text-small text-ink-muted md:col-start-3 md:mt-0 md:block md:text-right">
                          <span className="block text-ink">{findResort(e.resort)?.name[l]}</span>
                          <span className="tabular block">{when(e)}</span>
                          <span className="block">{categoryName(e.category, l)}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </>
        )}
      </div>
      <NextStep />
    </>
  );
}

function str(v: string | string[] | undefined): string | undefined {
  if (Array.isArray(v)) return v[0];
  return v;
}
