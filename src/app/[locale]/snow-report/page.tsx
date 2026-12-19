import type { Metadata } from "next";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { LinkButton } from "@/components/ui/button";
import { resorts } from "@/content/resorts";
import { Link } from "@/i18n/navigation";
import { getSnow } from "@/lib/conditions";
import { breadcrumbLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/metadata";
import { localePath } from "@/lib/site";
import { getWeather } from "@/lib/weather";
import type { Locale } from "@/i18n/routing";

export const revalidate = 900;

type Props = { params: Promise<{ locale: string }> };

const signed = (n: number) => `${n > 0 ? "+" : ""}${n}°`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const l = (await params).locale as Locale;
  const t = await getTranslations({ locale: l, namespace: "conditions" });
  return pageMetadata({ locale: l, path: "/snow-report", title: t("snowTitle"), description: t("snowDesc"), ogKicker: t("snow") });
}

export default async function SnowReportPage({ params }: Props) {
  const l = (await params).locale as Locale;
  setRequestLocale(l);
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
    <div className="site-container py-10 md:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbLd(l, [{ name: t("home"), path: "/" }, { name: t("snow"), path: "/snow-report" }])),
        }}
      />
      <Breadcrumb items={[{ name: t("home"), path: "/" }, { name: t("snow") }]} />
      <h1 className="max-w-3xl font-serif text-[32px] leading-[40px] md:text-[40px] md:leading-[48px]">{t("snowTitle")}</h1>
      <p className="mt-4 max-w-2xl text-ink-muted">{t("snowIntro")}</p>

      <ul className="mt-8 grid gap-4 lg:grid-cols-2">
        {rows.map(({ resort, weather, snow }) => (
          <li key={resort.slug} className="rounded-lg border border-line bg-surface p-6">
            <h2 className="font-serif text-[22px] leading-[30px]">
              <Link href={`/resorts/${resort.slug}` as never} className="hover:text-primary">{resort.name[l]}</Link>
            </h2>
            <dl className="mt-4 grid grid-cols-2 gap-4 text-small sm:grid-cols-4">
              <Figure label={t("now")}>{weather ? `${signed(weather.tempC)}C` : t("noReport")}</Figure>
              <Figure label={t("windCol")}>{weather ? `${weather.windMs} m/s` : t("noReport")}</Figure>
              <Figure label={t("depth")}>{snow ? `${snow.baseCm}–${snow.topCm} cm` : t("noReport")}</Figure>
              <Figure label={t("lifts")}>{snow ? `${snow.liftsOpen}/${snow.liftsTotal}` : t("noReport")}</Figure>
            </dl>
            {snow ? (
              <p className="mt-3 text-small text-ink-muted">
                {t("fresh")}: +{snow.new24hCm} cm ·{" "}
                {t("reported", {
                  when: fmt.dateTime(new Date(snow.at), { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Tbilisi" }),
                })}
              </p>
            ) : null}
            {weather ? (
              <div className="mt-5 border-t border-line pt-4">
                <h3 className="text-small text-ink-muted">{t("days")}</h3>
                <ol className="mt-2 grid grid-cols-5 gap-2 text-center text-small tabular">
                  {weather.days.map((d) => (
                    <li key={d.date}>
                      <span className="block text-ink-muted">
                        {fmt.dateTime(new Date(`${d.date}T12:00:00+04:00`), { weekday: "short", timeZone: "Asia/Tbilisi" })}
                      </span>
                      <span className="mt-1 block">{signed(d.maxC)}</span>
                      <span className="block text-ink-muted">{signed(d.minC)}</span>
                      <span className="block text-ink-muted">{t("precip", { n: d.precipMm })}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-small text-ink-muted">
        <a href="https://api.met.no/" className="underline hover:text-primary">{t("credit")}</a> (CC BY 4.0)
      </p>

      <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-lg border border-line bg-surface-raised p-6 sm:flex-row sm:items-center">
        <p>{t("bookNote")}</p>
        <LinkButton href={localePath(l, "/transfers")} variant="cta">{t("book")}</LinkButton>
      </div>
    </div>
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
