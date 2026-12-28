import type { Metadata } from "next";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { LinkButton } from "@/components/ui/button";
import { StatusPill } from "@/components/ui/status-pill";
import { getRoads } from "@/lib/conditions";
import { getWeather, snowLikely, type Weather } from "@/lib/weather";
import { breadcrumbLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/metadata";
import { RESTRICTION_KEY } from "@/lib/restrictions";
import type { Locale } from "@/i18n/routing";

export const revalidate = 900;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const l = (await params).locale as Locale;
  const t = await getTranslations({ locale: l, namespace: "conditions" });
  return pageMetadata({ locale: l, path: "/road-status", title: t("roadTitle"), description: t("roadDesc") });
}

export default async function RoadStatusPage({ params }: Props) {
  const l = (await params).locale as Locale;
  setRequestLocale(l);
  const [t, ts, fmt, roads] = await Promise.all([
    getTranslations("conditions"),
    getTranslations("status"),
    getFormatter(),
    getRoads(),
  ]);
  const forecasts = await Promise.all(roads.map((r) => getWeather({ lat: r.top.lat, lng: r.top.lng, altMinM: r.top.altM })));
  return (
    <div className="site-container py-10 md:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbLd(l, [{ name: t("home"), path: "/" }, { name: t("road"), path: "/road-status" }])),
        }}
      />
      <Breadcrumb items={[{ name: t("home"), path: "/" }, { name: t("road") }]} />
      <h1 className="max-w-3xl font-serif text-[32px] leading-[40px] md:text-[40px] md:leading-[48px]">{t("roadTitle")}</h1>
      <p className="mt-4 max-w-2xl text-ink-muted">{t("roadIntro")}</p>
      <ul className="mt-8 grid gap-4 md:grid-cols-2">
        {roads.map((r, i) => (
          <li key={r.slug} className="rounded-lg border border-line bg-surface p-6">
            <h2 className="font-serif text-[22px] leading-[30px]">{r.name[l]}</h2>
            {r.report ? (
              <>
                <div className="mt-3"><StatusPill status={r.report.status} label={ts(r.report.status)} /></div>
                <p className="mt-3">{t(RESTRICTION_KEY[r.report.restriction])}</p>
                <p className="mt-1 text-small text-ink-muted">
                  {t("reported", {
                    when: fmt.dateTime(new Date(r.report.at), { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Tbilisi" }),
                  })}
                </p>
              </>
            ) : (
              <p className="mt-3 text-ink-muted">{t("roadEmpty")}</p>
            )}
            <Forecast weather={forecasts[i] ?? null} altM={r.top.altM} t={t} />
          </li>
        ))}
      </ul>
      <p className="mt-4 text-small text-ink-muted">
        {t("forecastNote")}{" "}
        <a href="https://api.met.no/" className="underline hover:text-primary">{t("credit")}</a> (CC BY 4.0)
      </p>
      <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-lg border border-line bg-surface-raised p-6 sm:flex-row sm:items-center">
        <p>{t("bookNote")}</p>
        <LinkButton href="/transfers" variant="cta">{t("book")}</LinkButton>
      </div>
    </div>
  );
}

type T = Awaited<ReturnType<typeof getTranslations<"conditions">>>;

function Forecast({ weather, altM, t }: { weather: Weather | null; altM: number; t: T }) {
  if (!weather) return null;
  const tomorrow = weather.days[1];
  return (
    <div className="mt-5 border-t border-line pt-4 text-small">
      <h3 className="text-ink-muted">{t("topWeather", { m: altM })}</h3>
      <dl className="mt-2 grid grid-cols-3 gap-3 tabular">
        <div>
          <dt className="text-ink-muted">{t("now")}</dt>
          <dd className="mt-0.5">{`${weather.tempC > 0 ? "+" : ""}${weather.tempC}°C`}</dd>
        </div>
        <div>
          <dt className="text-ink-muted">{t("windCol")}</dt>
          <dd className="mt-0.5">{t("windValue", { n: weather.windMs })}</dd>
        </div>
        {tomorrow ? (
          <div>
            <dt className="text-ink-muted">{t("precipTomorrow")}</dt>
            <dd className="mt-0.5">{t("precip", { n: tomorrow.precipMm })}</dd>
          </div>
        ) : null}
      </dl>
      {snowLikely(weather) ? <p className="mt-3 font-medium">{t("snowAhead")}</p> : null}
    </div>
  );
}
