import type { Route, VehicleClass } from "@/content/types";

export const EXTRA_CHILD_SEAT_USD = 6;
export const EXTRA_SKI_RACK_USD = 8;
export const RETURN_MULTIPLIER = 1.9;

export type Extras = { childSeat?: boolean; skiRack?: boolean; returnLeg?: boolean };

export type Quote =
  | { valid: true; amount: number; base: number; maxPax: number }
  | { valid: false; reason: "class_unavailable" | "over_capacity"; maxPax: number };

export function quoteRoute(
  route: Pick<Route, "prices">,
  vehicleClass: VehicleClass,
  pax: number,
  extras: Extras = {},
): Quote {
  const price = route.prices[vehicleClass];
  if (!price) return { valid: false, reason: "class_unavailable", maxPax: 0 };
  if (pax > price.maxPax) return { valid: false, reason: "over_capacity", maxPax: price.maxPax };
  const base = vehicleClass === "shared" ? price.priceUsd * pax : price.priceUsd;
  let amount = base;
  if (extras.childSeat) amount += EXTRA_CHILD_SEAT_USD;
  if (extras.skiRack) amount += EXTRA_SKI_RACK_USD;
  if (extras.returnLeg) amount = Math.round(amount * RETURN_MULTIPLIER);
  return { valid: true, amount, base, maxPax: price.maxPax };
}

/**
 * Cancellation refund calculation.
 * - Road closure or ≥24h notice → full refund.
 * - Under 24h → 50% penalty.
 * - Flight delays (caller sets `reason: "flight_delay"`) → full refund.
 */
export function refundForCancellation(
  amount: number,
  hoursUntilDeparture: number,
  reason: string | undefined,
): number {
  if (reason === "road_closed" || reason === "flight_delay") return amount;
  if (hoursUntilDeparture >= 24) return amount;
  return Math.round(amount * 0.5);
}

/** A whole car first: a shared seat covers one person, and most people travel together. */
export function pickDefaultClass(route: Pick<Route, "prices">): VehicleClass {
  if (route.prices.sedan) return "sedan";
  if (route.prices.minivan) return "minivan";
  if (route.prices.suv4x4) return "suv4x4";
  return "shared";
}
