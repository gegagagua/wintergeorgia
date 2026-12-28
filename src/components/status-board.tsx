import { getFormatter, getTranslations } from "next-intl/server";
import { cn } from "@/lib/cn";
import type { Locale } from "@/i18n/routing";
import type { Status } from "@/content/types";
import { getResort } from "@/lib/content";
import { seasonStateFor } from "@/config/season";
import { getRoads, getSnow } from "@/lib/conditions";
import { getWeather } from "@/lib/weather";
import { RESTRICTION_KEY } from "@/lib/restrictions";
import { SeasonAlertForm } from "@/components/season-alert-form";

type Props = {
  locale: Locale;
  primaryResort?: string;
  primaryRoad?: string;
  tone?: "light" | "dark";
};

const dotColor: Record<Status, string> = {
  open: "bg-status-open",
  limited: "bg-status-limited",
  closed: "bg-status-closed",
};

const statusLabelColor: Record<Status, string> = {
  open: "text-status-open",
  limited: "text-status-limited",
  closed: "text-status-closed",
};

const seasonCopy = {
  en: {
    opensIn: (d: number) =>
      d <= 0 ? "Opening today" : d === 1 ? "Opens tomorrow" : `Opens in ${d} days`,
    openingDate: "Expected opening",
    notMeasured: "Not measured yet",
    seasonOver: "Season closed",
    seasonSummary: "Season closed — back in December",
    kicker: "Preseason",
    notify: "Email me when the lifts turn",
    openingAt: "Lifts spin at",
  },
  ru: {
    opensIn: (d: number) =>
      d <= 0 ? "Открытие сегодня" : d === 1 ? "Открытие завтра" : `Открытие через ${d} дн.`,
    openingDate: "Планируемое открытие",
    notMeasured: "Пока не замеряем",
    seasonOver: "Сезон закрыт",
    seasonSummary: "Сезон закрыт — возвращаемся в декабре",
    kicker: "Межсезонье",
    notify: "Напишите, когда подъёмники заработают",
    openingAt: "Подъёмники — с",
  },
  ka: {
    opensIn: (d: number) =>
      d <= 0 ? "დღეს იხსნება" : d === 1 ? "ხვალ იხსნება" : `იხსნება ${d} დღეში`,
    openingDate: "სავარაუდო გახსნა",
    notMeasured: "ჯერ არ იზომება",
    seasonOver: "სეზონი დახურულია",
    seasonSummary: "სეზონი დახურულია — ვბრუნდებით დეკემბერში",
    kicker: "სეზონგარე",
    notify: "შემატყობინეთ, როცა საბაგიროები ჩაირთვება",
    openingAt: "საბაგიროები — ",
  },
};

/**
 * Signature component. In-season: four live cells (road, snow, temp, lifts).
 * Preseason: countdown + capture form, never a fake zero.
 * Closed: a short summary panel.
 */
export async function StatusBoard({
  locale,
  primaryResort = "gudauri",
  primaryRoad = "jvari-pass",
  tone = "light",
}: Props) {
  const t = await getTranslations("status");
  const tc = await getTranslations("conditions");
  const fmt = await getFormatter();
  const road = (await getRoads()).find((r) => r.slug === primaryRoad);
  const resort = await getResort(primaryResort);
  if (!road || !resort) return null;

  const season = seasonStateFor(resort);
  const [snowReport, weather] = await Promise.all([getSnow(resort.slug), getWeather(resort)]);
  const sc = seasonCopy[locale];
  const isDark = tone === "dark";

  const updated = (iso: string) =>
    fmt.dateTime(new Date(iso), {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Tbilisi",
    });
  const dateShort = (iso: string) =>
    fmt.dateTime(new Date(iso), { month: "short", day: "numeric" });

  if (season.state !== "open") {
    return (
      <section
        aria-label="Conditions board"
        className={cn(
          "overflow-hidden rounded-lg border",
          isDark ? "border-white/10 bg-white/5" : "border-line bg-surface",
        )}
      >
        <div className={cn("grid gap-6 p-6 md:grid-cols-[1.3fr_1fr] md:p-8")}>
          <div>
            <p
              className={cn(
                "text-small tabular",
                isDark ? "text-dawn-soft" : "text-link",
              )}
            >
              {season.state === "preseason" ? sc.kicker : sc.seasonOver}
            </p>
            <h3
              className={cn(
                "mt-2 font-serif text-[28px] leading-[36px] md:text-[32px] md:leading-[40px]",
                isDark ? "text-snow" : "text-ink",
              )}
            >
              {season.state === "preseason" && season.daysToOpen !== undefined
                ? sc.opensIn(season.daysToOpen)
                : sc.seasonSummary}
            </h3>
            {season.state === "preseason" && season.opensOn ? (
              <p className={cn("mt-3 text-small", isDark ? "text-white/70" : "text-ink-muted")}>
                {sc.openingAt} <span className="tabular">{dateShort(season.opensOn)}</span>
                {season.reason ? ` · ${season.reason[locale]}` : ""}
              </p>
            ) : null}

            {road.report ? (
              <div className={cn("mt-5 flex items-center gap-2 text-small")}>
                <span
                  aria-hidden="true"
                  className={cn("inline-block h-2 w-2 rounded-full", dotColor[road.report.status])}
                />
                <span className={isDark ? "text-white/85" : "text-ink"}>
                  {road.name[locale]} · {t(road.report.status)}
                </span>
                <span className={isDark ? "text-white/75" : "text-ink-muted"}>
                  · {t("updatedAt", { when: updated(road.report.at) })}
                </span>
              </div>
            ) : null}
          </div>

          {season.state === "preseason" ? (
            <div
              className={cn(
                "rounded-md border p-4",
                isDark ? "border-white/10 bg-glacier/60" : "border-line bg-surface-raised",
              )}
            >
              <p className={cn("text-small", isDark ? "text-white/70" : "text-ink-muted")}>
                {sc.notify}
              </p>
              <div className="mt-3">
                <SeasonAlertForm resort={resort.slug} tone={tone} />
              </div>
            </div>
          ) : null}
        </div>
      </section>
    );
  }

  // In-season board. Status colors only where there is a real status.
  const cells: { label: string; value: string; status?: Status; meta: string; tone?: string }[] = [
    {
      label: t("road"),
      value: road.report ? t(road.report.status) : tc("noReport"),
      status: road.report?.status,
      meta: road.report
        ? `${road.name[locale]} · ${tc("reported", { when: updated(road.report.at) })}`
        : road.name[locale],
      tone:
        road.report && road.report.restriction !== "none"
          ? tc(RESTRICTION_KEY[road.report.restriction])
          : undefined,
    },
    snowReport
      ? {
          label: t("snow"),
          value: `${snowReport.topCm} cm`,
          meta: `${resort.name[locale]} · +${snowReport.new24hCm} cm 24h · ${updated(snowReport.at)}`,
        }
      : {
          label: tc("precipTomorrow"),
          value: weather?.days[1] ? tc("precip", { n: weather.days[1].precipMm }) : tc("noReport"),
          meta: resort.name[locale],
        },
    {
      label: t("temperature"),
      value: weather ? `${weather.tempC > 0 ? "+" : ""}${weather.tempC}°C` : tc("noReport"),
      meta: weather
        ? `${resort.name[locale]}, MET Norway`
        : resort.name[locale],
    },
    snowReport
      ? {
          label: t("lifts"),
          value: `${snowReport.liftsOpen}/${snowReport.liftsTotal}`,
          status:
            snowReport.liftsOpen === 0
              ? "closed"
              : snowReport.liftsOpen < snowReport.liftsTotal
                ? "limited"
                : "open",
          meta: tc("reported", { when: updated(snowReport.at) }),
        }
      : {
          label: tc("windCol"),
          value: weather ? tc("windValue", { n: weather.windMs }) : tc("noReport"),
          meta: resort.name[locale],
        },
  ];

  return (
    <section
      aria-label="Live conditions"
      className={cn(
        "grid grid-cols-2 gap-px overflow-hidden rounded-lg border md:grid-cols-4",
        isDark ? "border-white/10 bg-white/5" : "border-line bg-line",
      )}
    >
      {cells.map((c, i) => (
        <div
          key={c.label}
          className={cn(
            "gw-rise flex min-h-[132px] flex-col p-5 md:p-6",
            isDark ? "bg-glacier text-snow" : "bg-surface text-ink",
          )}
          style={{ animationDelay: `${i * 130}ms` }}
        >
          <div
            className={cn(
              "text-small",
              isDark ? "text-white/75" : "text-ink-muted",
            )}
          >
            {c.label}
          </div>

          <div className="mt-2 flex items-baseline gap-2.5">
            {c.status ? (
              <span
                aria-hidden="true"
                className={cn(
                  "inline-block h-2.5 w-2.5 shrink-0 translate-y-[-4px] rounded-full",
                  dotColor[c.status],
                )}
              />
            ) : null}
            <span
              className={cn(
                "font-serif tabular",
                c.value === tc("noReport")
                  ? "text-[20px] leading-[28px]"
                  : "text-[32px] leading-[36px] md:text-[36px] md:leading-[40px]",
                c.status && statusLabelColor[c.status],
              )}
            >
              {c.value}
            </span>
          </div>

          <div
            className={cn(
              "mt-auto pt-4 text-small",
              isDark ? "text-white/75" : "text-ink-muted",
            )}
          >
            {c.meta}
          </div>

          {c.tone ? (
            <div className="mt-2">
              <span className="inline-flex items-center gap-1.5 rounded-pill border border-status-limited/40 bg-status-limited/10 px-2 py-0.5 text-small tabular text-status-limited">
                <span aria-hidden="true" className="h-1 w-1 rounded-full bg-status-limited" />
                {c.tone}
              </span>
            </div>
          ) : null}
        </div>
      ))}
    </section>
  );
}

