"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useLocale } from "next-intl";
import type { Route, VehicleClass } from "@/content/types";
import { Field, Input, Checkbox, RadioGroup } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { PricePlate } from "@/components/ui/price-plate";
import {
  EXTRA_CHILD_SEAT_USD,
  EXTRA_SKI_RACK_USD,
  pickDefaultClass,
  quoteRoute,
  type Extras,
} from "@/lib/pricing";
import { readAttribution, track, transferProps } from "@/lib/analytics";

const tomorrow = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
};

const strings = {
  en: {
    vehicle: "Vehicle",
    sharedSeat: "Shared seat",
    sedan: "Sedan",
    minivan: "Minivan",
    suv: "4x4 SUV",
    perPerson: "Price per person",
    uptoPax: (p: number, g: number) => `Up to ${p} passengers · $${g} flat`,
    date: "Date",
    time: "Time",
    passengers: "Passengers",
    luggage: "Luggage pieces",
    ski: "Ski / snowboard bags",
    flight: "Flight number",
    flightHint: "So the driver can check for delays.",
    extras: "Extras",
    childSeat: (p: number) => `Child seat (+$${p})`,
    skiRack: (p: number) => `Ski rack (+$${p})`,
    returnLeg: "Return leg (-10%)",
    fullName: "Full name",
    phone: "Phone (WhatsApp)",
    phoneHint: "You get the driver's number 12 hours before pickup.",
    email: "Email",
    pickup: "Pickup address",
    pickupHint: "Hotel, apartment or landmark.",
    fixedPrice: "Fixed price",
    cancellationNote: "Free cancellation up to 24 hours before departure. Refund if the road closes.",
    cta: "Book the transfer",
    redirecting: "Booking…",
    overCapacity: (m: number) => `Max ${m} passengers for this vehicle.`,
    sharedMax: (m: number) => `One booking covers ${m} ${m === 1 ? "seat" : "seats"} in a shared car. For a group, choose a whole car.`,
    pickClass: "Select an available vehicle class.",
    fail: "Could not create the booking. Try again.",
    payFail: "The payment page did not open and nothing was charged. Try again in a few minutes.",
    priceFail: "The price has just changed. Reload the page to see the new one.",
  },
  ru: {
    vehicle: "Класс машины",
    sharedSeat: "Место в общей машине",
    sedan: "Седан",
    minivan: "Минивэн",
    suv: "Внедорожник 4x4",
    perPerson: "Цена за человека",
    uptoPax: (p: number, g: number) => `До ${p} пассажиров · $${g} фикс`,
    date: "Дата",
    time: "Время",
    passengers: "Пассажиров",
    luggage: "Багаж (мест)",
    ski: "Лыжи / сноуборды",
    flight: "Номер рейса",
    flightHint: "Чтобы водитель видел задержки.",
    extras: "Доплаты",
    childSeat: (p: number) => `Детское кресло (+$${p})`,
    skiRack: (p: number) => `Лыжный багажник (+$${p})`,
    returnLeg: "Обратно (-10%)",
    fullName: "Имя",
    phone: "Телефон (WhatsApp)",
    phoneHint: "Номер водителя вы получите за 12 часов до подачи.",
    email: "Email",
    pickup: "Адрес подачи",
    pickupHint: "Отель, квартира или ориентир.",
    fixedPrice: "Фиксированная цена",
    cancellationNote: "Бесплатная отмена за 24 часа и ранее. Возврат при закрытии дороги.",
    cta: "Забронировать трансфер",
    redirecting: "Бронируем…",
    overCapacity: (m: number) => `Максимум пассажиров для этой машины: ${m}.`,
    sharedMax: (m: number) => `Мест в общей машине в одном бронировании: ${m}. Для компании выберите машину целиком.`,
    pickClass: "Выберите доступный класс машины.",
    fail: "Не удалось создать бронь. Попробуйте снова.",
    payFail: "Страница оплаты не открылась, деньги не списаны. Попробуйте через несколько минут.",
    priceFail: "Цена только что изменилась. Обновите страницу, чтобы увидеть новую.",
  },
  ka: {
    vehicle: "მანქანის კლასი",
    sharedSeat: "ადგილი საერთო მანქანაში",
    sedan: "სედანი",
    minivan: "მინივენი",
    suv: "4x4 ჯიპი",
    perPerson: "ფასი ერთ ადამიანზე",
    uptoPax: (p: number, g: number) => `${p} მგზავრამდე · $${g} ფიქს.`,
    date: "თარიღი",
    time: "დრო",
    passengers: "მგზავრები",
    luggage: "ბარგი (ცალი)",
    ski: "თხილამურის / სნოუბორდის ჩანთა",
    flight: "ფრენის ნომერი",
    flightHint: "რომ მძღოლმა რეისის დაგვიანება ნახოს.",
    extras: "დანამატები",
    childSeat: (p: number) => `ბავშვის სავარძელი (+$${p})`,
    skiRack: (p: number) => `თხილამურის ჯიხური (+$${p})`,
    returnLeg: "უკან დაბრუნება (-10%)",
    fullName: "სახელი და გვარი",
    phone: "ტელეფონი (WhatsApp)",
    phoneHint: "მძღოლის ნომერს 12 საათით ადრე მიიღებთ.",
    email: "ელ-ფოსტა",
    pickup: "აყვანის მისამართი",
    pickupHint: "სასტუმრო, ბინა ან ორიენტირი.",
    fixedPrice: "ფიქსირებული ფასი",
    cancellationNote: "გაუქმება უფასოა გასვლამდე 24 საათით ადრე. თუ გზა დაიკეტა, თანხა სრულად ბრუნდება.",
    cta: "ტრანსფერის დაჯავშნა",
    redirecting: "იჯავშნება…",
    overCapacity: (m: number) => `ამ მანქანაში მაქსიმუმ ${m} მგზავრი ეტევა.`,
    sharedMax: (m: number) => `ერთი ჯავშანი საერთო მანქანაში ${m} ადგილს მოიცავს. თუ რამდენიმე ხართ, მთელი მანქანა აირჩიეთ.`,
    pickClass: "აირჩიეთ ხელმისაწვდომი კლასი.",
    fail: "ჯავშანი ვერ შეიქმნა. სცადეთ თავიდან.",
    payFail: "გადახდის გვერდი ვერ გაიხსნა, თანხა არ ჩამოჭრილა. სცადეთ რამდენიმე წუთში.",
    priceFail: "ფასი ახლახან შეიცვალა. ახლის სანახავად გვერდი განაახლეთ.",
  },
};

export function BookingForm({ route }: { route: Route }) {
  const locale = useLocale() as "en" | "ru" | "ka";
  const t = strings[locale] ?? strings.en;
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const classes = Object.entries(route.prices).filter(([, v]) => v) as [VehicleClass, { priceUsd: number; maxPax: number }][];
  const [vc, setVc] = useState<VehicleClass>(pickDefaultClass(route));
  const [pax, setPax] = useState(2);
  const [luggage, setLuggage] = useState(2);
  const [skiCount, setSkiCount] = useState(0);
  const [extras, setExtras] = useState<Extras>({});
  const [travelDate, setTravelDate] = useState(tomorrow());
  const [travelTime, setTravelTime] = useState("09:00");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [pickupAddress, setPickupAddress] = useState("");
  const [flightNo, setFlightNo] = useState("");

  // Carry over what was picked in the home page widget.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const date = q.get("date");
    const passengers = Number(q.get("pax"));
    const vehicle = q.get("vehicle") as VehicleClass | null;
    if (date && /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= tomorrow()) setTravelDate(date);
    if (Number.isInteger(passengers) && passengers >= 1 && passengers <= 9) setPax(passengers);
    if (vehicle && route.prices[vehicle]) setVc(vehicle);
  }, [route]);

  const isAirport = route.fromSlug.includes("airport");
  const quote = useMemo(() => quoteRoute(route, vc, pax, extras), [route, vc, pax, extras]);

  const problem = quote.valid
    ? null
    : quote.reason === "class_unavailable"
      ? t.pickClass
      : vc === "shared"
        ? t.sharedMax(quote.maxPax)
        : t.overCapacity(quote.maxPax);

  // What analytics reports if the visitor leaves: nothing until they touch the form.
  const progress = useRef<{ started: boolean; booked: boolean; lastField: string }>({ started: false, booked: false, lastField: "" });
  const details = { ...transferProps(route.slug, vc, quote.valid ? quote.amount : undefined), pax };

  useEffect(() => {
    track("view_item", transferProps(route.slug));
    const state = progress.current;
    const leave = () => {
      if (!state.started || state.booked) return;
      state.started = false;
      track("booking_abandoned", { route: route.slug, last_field: state.lastField });
    };
    window.addEventListener("pagehide", leave);
    return () => {
      window.removeEventListener("pagehide", leave);
      leave();
    };
  }, [route.slug]);

  const onFormChange = (e: React.FormEvent) => {
    const el = e.target as HTMLInputElement;
    progress.current.lastField = el.id || el.name || "extras";
    if (progress.current.started) return;
    progress.current.started = true;
    track("begin_checkout", details);
  };

  // The browser refuses to submit and marks each bad field: report the first.
  const invalidReported = useRef(false);
  const onInvalid = (e: React.FormEvent) => {
    if (invalidReported.current) return;
    invalidReported.current = true;
    setTimeout(() => (invalidReported.current = false));
    track("booking_error", { route: route.slug, reason: "field", field: (e.target as HTMLInputElement).id });
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!quote.valid) {
      return;
    }
    startTransition(async () => {
      const attribution = readAttribution();
      track("booking_submitted", details);
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          routeSlug: route.slug,
          travelDate,
          travelTime,
          pax,
          luggage,
          skiCount,
          vehicleClass: vc,
          customerName,
          phone,
          email,
          locale,
          pickupAddress: pickupAddress || undefined,
          flightNo: isAirport ? flightNo || undefined : undefined,
          extras,
          amountUsd: quote.valid ? quote.amount : 0,
          attribution,
        }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: unknown };
        track("booking_error", { route: route.slug, reason: typeof body.error === "string" ? body.error : "rejected" });
        setError(body.error === "payment_unavailable" ? t.payFail : body.error === "price_changed" ? t.priceFail : t.fail);
        return;
      }
      const body = (await res.json()) as { ref: string; redirectUrl: string };
      progress.current.booked = true;
      window.location.href = body.redirectUrl;
    });
  };

  return (
    <form onSubmit={onSubmit} onChange={onFormChange} onInvalidCapture={onInvalid} className="space-y-6">
      <div>
        <p className="mb-3 text-small font-medium text-ink">{t.vehicle}</p>
        <RadioGroup
          name="vehicleClass"
          value={vc}
          onChange={(v) => {
            setVc(v as VehicleClass);
            track("vehicle_selected", { route: route.slug, vehicle: v });
          }}
          options={classes.map(([k, v]) => ({
            value: k,
            label:
              k === "shared" ? t.sharedSeat : k === "sedan" ? t.sedan : k === "minivan" ? t.minivan : t.suv,
            hint: k === "shared" ? t.perPerson : t.uptoPax(v.maxPax, v.priceUsd),
          }))}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Field label={t.date} htmlFor="travelDate"><Input id="travelDate" type="date" min={tomorrow()} value={travelDate} onChange={(e) => setTravelDate(e.target.value)} required /></Field>
        <Field label={t.time} htmlFor="travelTime"><Input id="travelTime" type="time" value={travelTime} onChange={(e) => setTravelTime(e.target.value)} required /></Field>
        <Field label={t.passengers} htmlFor="pax"><Input id="pax" type="number" min={1} max={9} value={pax} onChange={(e) => setPax(Number(e.target.value))} required /></Field>
        <Field label={t.luggage} htmlFor="luggage"><Input id="luggage" type="number" min={0} max={20} value={luggage} onChange={(e) => setLuggage(Number(e.target.value))} /></Field>
        <Field label={t.ski} htmlFor="ski"><Input id="ski" type="number" min={0} max={20} value={skiCount} onChange={(e) => setSkiCount(Number(e.target.value))} /></Field>
        {isAirport ? (
          <Field label={t.flight} htmlFor="flight" hint={t.flightHint}><Input id="flight" value={flightNo} onChange={(e) => setFlightNo(e.target.value.toUpperCase())} placeholder="A9 123" /></Field>
        ) : null}
      </div>

      <Field label={t.extras}>
        <div className="grid gap-2 md:grid-cols-3">
          <Checkbox label={t.childSeat(EXTRA_CHILD_SEAT_USD)} checked={!!extras.childSeat} onChange={(e) => setExtras((x) => ({ ...x, childSeat: e.target.checked }))} />
          <Checkbox label={t.skiRack(EXTRA_SKI_RACK_USD)} checked={!!extras.skiRack} onChange={(e) => setExtras((x) => ({ ...x, skiRack: e.target.checked }))} />
          <Checkbox label={t.returnLeg} checked={!!extras.returnLeg} onChange={(e) => setExtras((x) => ({ ...x, returnLeg: e.target.checked }))} />
        </div>
      </Field>

      <div className="grid gap-4 md:grid-cols-2">
        <Field label={t.fullName} htmlFor="name"><Input id="name" value={customerName} onChange={(e) => setCustomerName(e.target.value)} required /></Field>
        <Field label={t.phone} htmlFor="phone" hint={t.phoneHint}><Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required /></Field>
        <Field label={t.email} htmlFor="email"><Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></Field>
        <Field label={t.pickup} htmlFor="pickup" hint={t.pickupHint}><Input id="pickup" value={pickupAddress} onChange={(e) => setPickupAddress(e.target.value)} /></Field>
      </div>

      <div className="flex flex-col items-start justify-between gap-4 rounded-lg border border-line bg-surface-raised p-5 sm:flex-row sm:items-center">
        <div>
          <div className="text-small text-ink-muted">{t.fixedPrice}</div>
          <div className="mt-1" aria-live="polite">
            {quote.valid ? <PricePlate usd={quote.amount} size="lg" /> : <p className="font-medium text-status-limited">{problem}</p>}
          </div>
          <div className="mt-1 text-small text-ink-muted">{t.cancellationNote}</div>
        </div>
        <Button type="submit" variant="cta" size="lg" className="shrink-0" disabled={pending || !quote.valid}>
          {pending ? t.redirecting : t.cta}
        </Button>
      </div>

      {error ? (
        <p className="text-small text-status-closed" role="alert">{error}</p>
      ) : null}
    </form>
  );
}
