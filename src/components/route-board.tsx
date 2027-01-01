import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { Route } from "@/content/types";
import { Photo } from "@/components/photo";
import { routeImages } from "@/lib/images";
import { Price } from "@/components/ui/price";
import { routeFromPrice } from "@/lib/route-pricing";

/** Routes as a departures board: one row each, so prices and times line up. */
export async function RouteBoard({ routes }: { routes: Route[] }) {
  const t = await getTranslations("route");
  const l = (await getLocale()) as Locale;
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
      {routes.map((r) => {
        const from = routeFromPrice(r);
        return (
          <li key={r.slug}>
            <Link
              href={`/transfers/${r.slug}` as never}
              className="group grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-4 py-4 md:py-3 transition-colors duration-150 hover:bg-primary/[0.06] md:grid-cols-[128px_1fr_200px_190px_24px] md:px-5"
            >
              <span className="relative hidden h-[80px] overflow-hidden rounded-md bg-glacier md:block">
                {routeImages[r.slug] ? (
                  <Photo src={routeImages[r.slug].src} alt="" fill quality={60} sizes="128px" className="object-cover transition-transform duration-500 group-hover:scale-110" />
                ) : null}
              </span>
              <span className="font-serif text-[19px] font-semibold leading-[27px] group-hover:text-primary">
                {r.from[l]} → {r.to[l]}
              </span>
              <span className="tabular col-start-1 text-small text-ink-muted md:col-start-3">
                {t("distance", { km: r.distanceKm })}, {t("hours", { h: r.durationMin / 60 })}
                {r.requires4x4 ? <span className="ml-2 rounded-pill border border-line px-2 text-ink">4x4</span> : null}
              </span>
              <span className="col-start-2 row-span-2 row-start-1 text-right md:col-start-4 md:row-span-1">
                {from ? (
                  <>
                    <Price usd={from.priceUsd} from />
                    <span className="block text-small text-ink-muted">{from.perSeat ? t("perSeat") : t("perVehicle")}</span>
                  </>
                ) : null}
              </span>
              <ArrowRight
                aria-hidden="true"
                strokeWidth={1.75}
                className="hidden h-[20px] w-[20px] text-ink-muted group-hover:text-primary md:block"
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
