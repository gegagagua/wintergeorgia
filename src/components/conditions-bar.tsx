import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import type { Locale } from "@/i18n/routing";
import { findResort } from "@/content/resorts";
import { seasonStateFor } from "@/config/season";
import { getRoads, getSnow } from "@/lib/conditions";
import { getWeather } from "@/lib/weather";
import { TbilisiTime } from "./tbilisi-time";

const preseasonCopy: Record<Locale, (days: number) => string> = {
  en: (d) => (d <= 0 ? "Season opens today" : d === 1 ? "Season opens tomorrow" : `Season opens in ${d} days`),
  ru: (d) => (d <= 0 ? "Открытие сегодня" : d === 1 ? "Открытие завтра" : `Открытие через ${d} дн.`),
  ka: (d) => (d <= 0 ? "დღეს იხსნება" : d === 1 ? "ხვალ იხსნება" : `იხსნება ${d} დღეში`),
};

const closedCopy: Record<Locale, string> = {
  en: "Season closed — back in December",
  ru: "Сезон закрыт — возвращаемся в декабре",
  ka: "სეზონი დახურულია — ვბრუნდებით დეკემბერში",
};

/**
 * Thin top bar. In-season: live conditions. Preseason: countdown pill.
 * Never shows a 0 cm reading.
 */
export async function ConditionsBar({ locale }: { locale: Locale }) {
  const t = await getTranslations("status");
  const tc = await getTranslations("conditions");
  const road = (await getRoads()).find((r) => r.slug === "jvari-pass");
  const resort = findResort("gudauri");
  if (!road || !resort) return null;

  const season = seasonStateFor(resort);
  const [snow, weather] = await Promise.all([getSnow(resort.slug), getWeather(resort)]);
  const status = road.report?.status;

  const statusDot =
    status === "open" ? "bg-status-open" : status === "limited" ? "bg-status-limited" : "bg-status-closed";

  return (
    <div className="border-b border-white/10 bg-night text-snow">
      <div className="site-container scrollbar-none flex h-[36px] items-center gap-4 overflow-x-auto whitespace-nowrap text-small text-white/75">
        <Link href="/road-status" className="inline-flex shrink-0 items-center gap-2 hover:text-snow">
          {status ? <span aria-hidden="true" className={cn("h-1.5 w-1.5 rounded-full", statusDot)} /> : null}
          <span className="text-white/60">{road.name[locale]}</span>
          <span className="tabular">{status ? t(status) : tc("noReport")}</span>
        </Link>

        <span aria-hidden="true" className="h-3 w-px shrink-0 bg-white/15" />

        {season.state === "open" ? (
          <Link href="/snow-report" className="inline-flex shrink-0 items-center gap-4 hover:text-snow">
            {weather ? (
              <span className="tabular">
                <span className="text-white/60">{resort.name[locale]}</span> {weather.tempC > 0 ? "+" : ""}
                {weather.tempC}°C
              </span>
            ) : null}
            {snow ? (
              <span className="tabular">
                <span className="text-white/60">{t("snow")}</span> {snow.topCm} cm · {t("lifts")} {snow.liftsOpen}/
                {snow.liftsTotal}
              </span>
            ) : weather ? null : (
              <span>{t("snow")}</span>
            )}
          </Link>
        ) : season.state === "preseason" ? (
          <Link href="/snow-report" className="inline-flex shrink-0 items-center gap-2 hover:text-snow">
            <span className="text-dawn-soft">{preseasonCopy[locale](season.daysToOpen ?? 0)}</span>
          </Link>
        ) : (
          <span className="shrink-0 text-white/70">{closedCopy[locale]}</span>
        )}

        <TbilisiTime className="ml-auto inline-flex shrink-0 items-center text-small" />
      </div>
    </div>
  );
}
