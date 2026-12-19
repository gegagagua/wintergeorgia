"use client";

import { useMemo, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import type { Route, VehicleClass } from "@/content/types";
import { quoteRoute } from "@/lib/pricing";
import { Button } from "@/components/ui/button";

type Props = { routes: QuickRoute[] };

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
export function QuickBookWidget({ routes }: Props) {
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

  const vehicleLabel = (c: "shared" | "sedan" | "minivan" | "suv4x4") => t(c);

  return (
    <div className="relative overflow-hidden rounded-lg bg-surface p-5 text-ink">
      <h2 className="mb-3 font-serif text-[22px] leading-[30px]">{t("title")}</h2>

      <label className="mb-3 block text-small">
        <span className="mb-1 block text-ink-muted">{t("route")}</span>
        <div>
          <select
            value={routeSlug}
            onChange={(e) => onRouteChange(e.target.value)}
            className="h-[46px] w-full rounded-sm border border-line bg-surface px-3 text-[16px] text-ink"
          >
            {routes.map((r) => (
              <option key={r.slug} value={r.slug}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
        <p className="mt-1 text-small text-ink-muted tabular">
          {t("facts", { km: activeRoute.distanceKm, h: Math.round(activeRoute.durationMin / 6) / 10 })}
          {activeRoute.requires4x4 ? `, ${t("need4x4")}` : ""}
        </p>
      </label>

      <div className="mb-3 grid grid-cols-2 gap-3">
        <label className="text-small">
          <span className="mb-1 block text-ink-muted">{t("date")}</span>
          <input
            type="date"
            value={travelDate}
            min={tomorrow()}
            onChange={(e) => setTravelDate(e.target.value)}
            className="block h-[46px] w-full rounded-sm border border-line bg-surface px-3 text-[16px] text-ink"
          />
        </label>
        <label className="text-small">
          <span className="mb-1 block text-ink-muted">{t("passengers")}</span>
          <input
            type="number"
            min={1}
            max={9}
            value={pax}
            onChange={(e) => setPax(Number(e.target.value))}
            className="block h-[46px] w-full rounded-sm border border-line bg-surface px-3 text-[16px] text-ink tabular"
          />
        </label>
      </div>

      <div className="mb-4">
        <span className="mb-1.5 block text-small text-ink-muted">{t("vehicle")}</span>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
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
                  "min-h-[44px] rounded-sm border px-2 text-small transition-colors duration-150 tabular " +
                  (active
                    ? "border-primary bg-primary/10 font-semibold text-ink"
                    : avail
                      ? "border-line bg-surface text-ink hover:border-primary-hover"
                      : "border-line bg-surface text-ink-muted line-through opacity-60")
                }
              >
                {vehicleLabel(c)}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mb-4 flex items-baseline justify-between border-t border-line pt-4">
        <div>
          <p className="text-small text-ink-muted">{t("fixedPrice")}</p>
          <p className="tabular mt-1 inline-block rounded-sm bg-accent px-2 text-[26px] font-semibold leading-[36px] text-night">
            {quote.valid ? `${quote.amount.toLocaleString("en-US")} ₾` : "—"}
          </p>
        </div>
        <div className="text-right text-small text-ink-muted">
          {quote.valid ? (
            <>
              {vc === "shared" ? t("perGroup") : t("flatAllIn")}
              <br />
              {t("cancelFree")}
            </>
          ) : (
            <span className="text-status-limited">{t("maxPaxForClass", { n: quote.maxPax })}</span>
          )}
        </div>
      </div>

      <Button
        variant="cta"
        size="md"
        arrow
        onClick={goBook}
        disabled={pending || !quote.valid}
        className="!w-full"
      >
        {pending ? t("opening") : t("continueBooking")}
      </Button>

    </div>
  );
}

function pickDefaultClass(route: Pick<Route, "prices">): VehicleClass {
  if (route.prices.sedan) return "sedan";
  if (route.prices.minivan) return "minivan";
  if (route.prices.suv4x4) return "suv4x4";
  return "shared";
}
