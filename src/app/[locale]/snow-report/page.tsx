import type { Metadata } from "next";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { getResorts } from "@/lib/content";
import { Link } from "@/i18n/navigation";
import { getSnow } from "@/lib/conditions";
import { breadcrumbLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/metadata";
import { getWeather, type Weather } from "@/lib/weather";
import { PageHero } from "@/components/page-hero";
import { NextStep } from "@/components/next-step";
import type { Locale } from "@/i18n/routing";

export const revalidate = 900;

type Props = { params: Promise<{ locale: string }> };

const signed = (n: number) => `${n > 0 ? "+" : ""}${n}°`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const l = (await params).locale as Locale;
  const t = await getTranslations({ locale: l, namespace: "conditions" });
  return pageMetadata({ locale: l, path: "/snow-report", title: t("snowTitle"), description: t("snowDesc") });
}

export default async function SnowReportPage({ params }: Props) {
  const l = (await params).locale as Locale;
  setRequestLocale(l);
  const resorts = await getResorts();
  const [t, fmt, rows] = await Promise.all([
    getTranslations("conditions"),
    getFormatter(),
    Promise.all(
      resorts.map(async (r) => {
        const [weather, snow] = await Promise.all([getWeather(r), getSnow(r.slug)]);
        return { resort: r, weather, snow };
      }),
    ),
  ]);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbLd(l, [{ name: t("home"), path: "/" }, { name: t("snow"), path: "/snow-report" }])),
        }}
      />
      <PageHero view="tetnuldi" locale={l} crumbs={[{ name: t("home"), path: "/" }, { name: t("snow") }]} title={t("snowTitle")}>
        <p>{t("snowIntro")}</p>
      </PageHero>
      <div className="site-container py-10 md:py-12">

      <ul className="grid gap-4 lg:grid-cols-2">
        {rows.map(({ resort, weather, snow }) => (
          <li key={resort.slug} className="rounded-lg border border-line bg-surface p-6">
            <h2 className="font-serif text-[22px] leading-[30px]">
              <Link href={`/resorts/${resort.slug}` as never} className="hover:text-primary">{resort.name[l]}</Link>
            </h2>
            <dl className="mt-4 grid grid-cols-2 gap-4 text-small sm:grid-cols-4">
              <Figure label={t("now")}>{weather ? `${signed(weather.tempC)}C` : t("noReport")}</Figure>
              <Figure label={t("windCol")}>{weather ? t("windValue", { n: weather.windMs }) : t("noReport")}</Figure>
              {snow ? (
                <>
                  <Figure label={t("depth")}>{`${snow.baseCm}–${snow.topCm} cm`}</Figure>
                  <Figure label={t("lifts")}>{`${snow.liftsOpen}/${snow.liftsTotal}`}</Figure>
                </>
              ) : (
                <div className="col-span-2">
                  <dt className="text-ink-muted">{t("depth")}, {t("lifts")}</dt>
                  <dd className="mt-1">{t("noReport")}</dd>
                </div>
              )}
            </dl>
            {snow ? (
              <p className="mt-3 text-small text-ink-muted">
                {t("fresh")}: +{snow.new24hCm} cm ·{" "}
                {t("reported", {
                  when: fmt.dateTime(new Date(snow.at), { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Tbilisi" }),
                })}
              </p>
            ) : null}
            {weather ? <Week days={weather.days} title={t("days")} mm={(n) => t("precip", { n })} day={(d) => fmt.dateTime(new Date(`${d}T12:00:00+04:00`), { weekday: "short", timeZone: "Asia/Tbilisi" })} /> : null}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-small text-ink-muted">
        <a href="https://api.met.no/" className="underline hover:text-primary">{t("credit")}</a> (CC BY 4.0)
      </p>

      </div>
      <NextStep />
    </>
  );
}

function Figure({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-ink-muted">{label}</dt>
      <dd className="mt-1 text-[17px] tabular">{children}</dd>
    </div>
  );
}

/** Five days on one temperature scale: the bar runs from the night low to the day high. */
function Week({ days, title, day, mm }: { days: Weather["days"]; title: string; day: (date: string) => string; mm: (n: number) => string }) {
  const low = Math.min(...days.map((d) => d.minC));
  const span = Math.max(...days.map((d) => d.maxC)) - low || 1;
  return (
    <div className="mt-5 border-t border-line pt-4">
      <h3 className="text-small text-ink-muted">{title}</h3>
      <ol className="tabular mt-3 grid grid-cols-5 gap-2 text-center text-small">
        {days.map((d) => (
          <li key={d.date}>
            <span className="block text-ink-muted">{day(d.date)}</span>
            <span className="relative mt-2 block h-[132px]">
              <span className="absolute inset-x-0" style={{ top: `${((low + span - d.maxC) / span) * 55}%` }}>
                <span className="block leading-[22px]">{signed(d.maxC)}</span>
                <span className="mx-auto block w-[8px] rounded-pill bg-primary" style={{ height: `${Math.max(((d.maxC - d.minC) / span) * 72, 8)}px` }} />
                <span className="block leading-[22px] text-ink-muted">{signed(d.minC)}</span>
              </span>
            </span>
            <span className="mt-1 block text-ink-muted">{mm(d.precipMm)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
