import { createHash } from "node:crypto";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ContactBlock } from "@/components/contact-block";
import { PaymentRefresh } from "@/components/payment-refresh";
import { TrackOnce } from "@/components/track-once";
import { LinkButton } from "@/components/ui/button";
import { Price } from "@/components/ui/price";
import { StatusPill } from "@/components/ui/status-pill";
import { findRoute } from "@/content/routes";
import { transferProps } from "@/lib/analytics";
import { extrasLabel, paidOnline, vehicleLabel } from "@/lib/booking-labels";
import { getBooking } from "@/lib/booking-store";
import { getRoute } from "@/lib/catalog";
import { usd } from "@/lib/money";
import { awaitingPayment } from "@/lib/payment";
import type { Locale } from "@/i18n/routing";

const REFUND_TEXT = { pending: "refundPending", succeeded: "refundSent", failed: "refundFailed" } as const;

export const dynamic = "force-dynamic";
// The address opens the booking: do not pass it on to the next site or to analytics.
export const metadata = { referrer: "strict-origin" as const, robots: { index: false, follow: false } };

export default async function ConfirmationPage({
  params,
}: {
  params: Promise<{ locale: string; ref: string }>;
}) {
  const { locale, ref } = await params;
  const l = locale as Locale;
  setRequestLocale(l);
  const [t, fmt, b] = await Promise.all([
    getTranslations("confirmation"),
    getFormatter(),
    getBooking(ref),
  ]);
  if (!b) notFound();
  const route = (await getRoute(b.routeSlug)) ?? findRoute(b.routeSlug);
  const pickupAt = new Date(`${b.travelDate}T${b.travelTime}:00+04:00`);

  const confirmed = b.status === "paid" || b.status === "assigned" || b.status === "completed";
  const waiting = awaitingPayment(b);
  const failed = b.status === "pending" || b.cancelledReason === "payment_declined";
  const heading = confirmed ? t("title") : waiting ? t("waitingTitle") : failed ? t("failedTitle") : t("cancelledTitle");

  // For analytics: an id that cannot be turned back into the booking reference.
  const trackingId = createHash("sha256").update(`${b.ref}|${b.createdAt}|${b.email}`).digest("hex").slice(0, 20);
  const trip = { ...transferProps(b.routeSlug, b.vehicleClass, b.currency === "USD" ? b.amount : undefined), pax: b.pax };
  const fresh = Date.now() - Date.parse(b.createdAt) < 24 * 3_600_000;

  return (
    <div className="site-container py-10 md:py-14">
      {fresh && confirmed ? <TrackOnce event="booking_confirmed" id={trackingId} props={{ ...trip, payment: paidOnline(b) ? "online" : "later" }} /> : null}
      {fresh && confirmed && paidOnline(b) ? <TrackOnce event="purchase" id={trackingId} props={{ ...trip, transaction_id: trackingId }} /> : null}
      {fresh && failed && !waiting ? <TrackOnce event="payment_failed" id={trackingId} props={trip} /> : null}
      <Breadcrumb
        items={[
          { name: t("home"), path: "/" },
          { name: t("transfers"), path: "/transfers" },
          { name: b.ref },
        ]}
      />

      <header className="max-w-3xl">
        {waiting ? (
          <span className="inline-flex rounded-pill border border-line bg-surface px-2.5 py-0.5 text-small tabular text-ink">{b.ref}</span>
        ) : (
          <StatusPill status={confirmed ? "open" : "closed"} label={b.ref} />
        )}
        <h1 className="mt-4 font-serif text-[32px] leading-[40px] md:text-[40px] md:leading-[48px]">{heading}</h1>
        <p className="mt-3 text-ink-muted">
          {waiting ? <PaymentRefresh /> : null}
          {confirmed ? t("thanks", { name: b.customerName }) : waiting ? t("waitingBody") : failed ? t("failedBody") : t("cancelledBody")}
        </p>
        {confirmed && process.env.RESEND_API_KEY ? (
          <p className="mt-2 text-small text-ink-muted">{t("emailNote", { email: b.email })}</p>
        ) : null}
      </header>

      <div className="mt-8 grid items-start gap-6 md:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <section className="rounded-lg border border-line bg-surface p-6">
            <p className="text-small text-ink-muted">{t("trip")}</p>
            <h2 className="mt-1 font-serif text-[24px] leading-[32px]">
              {route ? `${route.from[l]} → ${route.to[l]}` : b.routeSlug}
            </h2>
            <dl className="mt-5 grid gap-x-6 gap-y-4 text-small sm:grid-cols-2">
              <Item label={t("reference")}>{b.ref}</Item>
              <Item label={t("date")}>{fmt.dateTime(pickupAt, { dateStyle: "full", timeZone: "Asia/Tbilisi" })}</Item>
              <Item label={t("time")}>{b.travelTime}</Item>
              <Item label={t("vehicle")}>{vehicleLabel(b.vehicleClass, l)}</Item>
              <Item label={t("passengers")}>{b.pax}</Item>
              <Item label={t("luggage")}>{b.luggage}</Item>
              <Item label={t("skis")}>{b.skiCount}</Item>
              <Item label={t("extras")}>{extrasLabel(b.extras, l)}</Item>
              <Item label={t("pickup")}>{b.pickupAddress ?? t("pickupMissing")}</Item>
              {b.flightNo ? <Item label={t("flight")}>{b.flightNo}</Item> : null}
            </dl>
          </section>

          <section className="rounded-lg border border-line bg-surface p-6">
            <h2 className="font-serif text-[20px] leading-[28px]">{t("contact")}</h2>
            <dl className="mt-4 grid gap-x-6 gap-y-4 text-small sm:grid-cols-2">
              <Item label={t("name")}>{b.customerName}</Item>
              <Item label={t("phone")}>{b.phone}</Item>
              <Item label={t("email")}>{b.email}</Item>
            </dl>
          </section>
        </div>

        <aside className="space-y-6">
          <ContactBlock locale={l} />
          <section className="rounded-lg border border-line bg-surface-raised p-6">
            <p className="text-small text-ink-muted">{t("price")}</p>
            <div className="mt-1">{b.currency === "USD" ? <Price usd={b.amount} size="lg" /> : <Price gel={b.amount} size="lg" />}</div>
            {paidOnline(b) ? <p className="mt-2 text-small">{t("paid")}</p> : waiting ? null : <p className="mt-2 text-small">{t("notCharged")}</p>}
            {b.refundAmount && b.refundStatus ? (
              <p className="mt-2 text-small">{t(REFUND_TEXT[b.refundStatus], { amount: usd(b.refundAmount) })}</p>
            ) : null}
            <p className="mt-2 text-small text-ink-muted">{t("cancellation")}</p>
          </section>

          {confirmed ? (
            <section className="rounded-lg border border-line bg-surface p-6">
              <h2 className="font-serif text-[20px] leading-[28px]">{t("next")}</h2>
              <ol className="mt-4 list-decimal space-y-3 pl-5 text-small text-ink-muted">
                <li>{t("step1")}</li>
                <li>{t("step2")}</li>
                <li>{t("step3")}</li>
              </ol>
            </section>
          ) : null}

          {confirmed ? (
            <div className="grid gap-3">
              <LinkButton href="/snow-report" variant="outline">{t("snow")}</LinkButton>
              <LinkButton href="/things-to-do" variant="ghost">{t("plan")}</LinkButton>
            </div>
          ) : waiting && b.checkoutUrl ? (
            <LinkButton href={b.checkoutUrl} variant="cta" className="w-full">{t("payNow")}</LinkButton>
          ) : (
            <LinkButton href="/transfers" variant="cta" className="w-full">{t("again")}</LinkButton>
          )}
        </aside>
      </div>
    </div>
  );
}

function Item({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-ink-muted">{label}</dt>
      <dd className="mt-0.5 break-words text-ink">{children}</dd>
    </div>
  );
}
