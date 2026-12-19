import en from "../../messages/en.json";
import ka from "../../messages/ka.json";
import ru from "../../messages/ru.json";
import type { Locale } from "@/i18n/routing";
import type { Booking } from "./booking-store";

const copy = { en: en.booking, ru: ru.booking, ka: ka.booking };

export function vehicleLabel(vehicleClass: Booking["vehicleClass"], locale: Locale): string {
  return copy[locale].vehicle[vehicleClass];
}

export function extrasLabel(extras: Booking["extras"], locale: Locale): string {
  const t = copy[locale].extras;
  const chosen = (["childSeat", "skiRack", "returnLeg"] as const).filter((k) => extras[k]);
  return chosen.length ? chosen.map((k) => t[k]).join(", ") : t.none;
}

/** False while the mock provider is in place: it confirms without taking money. */
export function paidOnline(booking: Pick<Booking, "paymentRef">): boolean {
  return Boolean(booking.paymentRef) && !booking.paymentRef?.startsWith("mock_");
}
