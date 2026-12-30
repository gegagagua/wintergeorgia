"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import type { Route, VehicleClass } from "@/content/types";
import { quoteRoute } from "@/lib/pricing";
import { Button } from "@/components/ui/button";

type Props = { routes: QuickRoute[]; /** Route picked elsewhere on the page. */ suggested?: string };

const tomorrow = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
};

export type QuickRoute = Pick<Route, "slug" | "distanceKm" | "durationMin" | "requires4x4" | "prices"> & { label: string };

/**
 * Inline quick-book widget for the hero. Live quote, feels like a booking
 * counter. Submits to the route page with pre-filled state.
 */
export function QuickBookWidget({ routes, suggested }: Props) {
  const t = useTranslations("quickBook");
  const router = useRouter();
  const [routeSlug, setRouteSlug] = useState(routes[0]?.slug ?? "tbilisi-airport-gudauri");
  const activeRoute = routes.find((r) => r.slug === routeSlug) ?? routes[0]!;
  const [vc, setVc] = useState<VehicleClass>(pickDefaultClass(activeRoute));
  const [pax, setPax] = useState(2);
  const [travelDate, setTravelDate] = useState(tomorrow());
  const [pending, startTransition] = useTransition();

  const quote = useMemo(() => quoteRoute(activeRoute, vc, pax), [activeRoute, vc, pax]);

  const onRouteChange = (slug: string) => {
    const next = routes.find((r) => r.slug === slug);
    if (!next) return;
    setRouteSlug(next.slug);
    setVc(pickDefaultClass(next));
  };

  useEffect(() => {
    const next = routes.find((r) => r.slug === suggested);
    if (!next) return;
    setRouteSlug(next.slug);
    setVc(pickDefaultClass(next));
  }, [suggested, routes]);

  const goBook = () => {
    startTransition(() => {
      const query = new URLSearchParams({ date: travelDate, pax: String(pax), vehicle: vc });
      router.push(`/transfers/${routeSlug}?${query}#book` as never);
    });
  };

  const classes = Object.entries(activeRoute.prices).filter(([, v]) => v) as [
    VehicleClass,
    { priceGel: number; maxPax: number },
  ][];


  const field = "block h-[48px] w-full rounded-sm border border-line bg-surface px-3 text-[16px] text-ink";

  return (
    <div className="rounded-b-lg bg-surface p-4 text-ink md:p-5">
      <h2 className="sr-only">{t("title")}</h2>
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-[minmax(0,2.1fr)_minmax(0,1.1fr)_96px_minmax(0,1fr)_auto] lg:items-end">
        <label className="text-small md:col-span-2 lg:col-span-1">
          <span className="mb-1 block text-ink-muted">{t("route")}</span>
          <select value={routeSlug} onChange={(e) => onRouteChange(e.target.value)} className={field}>
            {routes.map((r) => (
              <option key={r.slug} value={r.slug}>
                {r.label}
              </option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-[1fr_96px] gap-3 md:col-span-2 lg:contents">
          <label className="text-small">
            <span className="mb-1 block text-ink-muted">{t("date")}</span>
            <input type="date" value={travelDate} min={tomorrow()} onChange={(e) => setTravelDate(e.target.value)} className={field} />
          </label>
          <label className="text-small">
            <span className="mb-1 block text-ink-muted">{t("passengers")}</span>
            <input type="number" min={1} max={9} value={pax} onChange={(e) => setPax(Number(e.target.value))} className={field + " tabular"} />
          </label>
        </div>
        <div className="flex items-center justify-between gap-3 md:col-span-2 lg:col-span-1 lg:block lg:pl-3">
          <p className="text-small text-ink-muted lg:mb-1">{t("fixedPrice")}</p>
          <p className="tabular inline-block rounded-sm bg-accent px-2 text-[26px] font-semibold leading-[40px] text-night lg:leading-[48px]" aria-live="polite">
            {quote.valid ? `${quote.amount.toLocaleString("en-US")} ₾` : "—"}
          </p>
        </div>
        <Button variant="cta" size="md" arrow onClick={goBook} disabled={pending || !quote.valid} className="w-full md:col-span-2 lg:col-span-1 lg:w-auto">
          {pending ? t("opening") : t("continueBooking")}
        </Button>
      </div>

      <div className="mt-3 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label={t("vehicle")} className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:flex">
          {(["shared", "sedan", "minivan", "suv4x4"] as const).map((c) => {
            const avail = classes.find(([k]) => k === c);
            const active = vc === c;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={active}
                disabled={!avail}
                onClick={() => setVc(c)}
                className={
                  "min-h-[44px] rounded-sm border px-4 text-small transition-colors duration-150 tabular " +
                  (active
                    ? "border-primary bg-primary/10 font-semibold text-ink"
                    : avail
                      ? "border-line bg-surface text-ink hover:border-primary-hover"
                      : "border-line bg-surface text-ink-muted line-through opacity-60")
                }
              >
                {t(c)}
              </button>
            );
          })}
        </div>
        <p className="tabular text-small text-ink-muted">
          {quote.valid ? (
            <>
              {t("facts", { km: activeRoute.distanceKm, h: Math.round(activeRoute.durationMin / 6) / 10 })}
              {activeRoute.requires4x4 ? `, ${t("need4x4")}` : ""}. {t("cancelFree")}
            </>
          ) : (
            <span className="font-medium text-status-limited">{t("maxPaxForClass", { n: quote.maxPax })}</span>
          )}
        </p>
      </div>
    </div>
  );
}

function pickDefaultClass(route: Pick<Route, "prices">): VehicleClass {
  if (route.prices.sedan) return "sedan";
  if (route.prices.minivan) return "minivan";
  if (route.prices.suv4x4) return "suv4x4";
  return "shared";
}
