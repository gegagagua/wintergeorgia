import "server-only";
import { getBooking, getBookingByPayment, updateBooking, type Booking } from "./booking-store";
import { paidOnline } from "./booking-labels";
import { createCheckout, createRefund, dodoEnabled, DodoError, type DodoEvent } from "./dodo";
import { queueNotification } from "./notify";

/** An unfinished payment can be resumed for this long. */
export const CHECKOUT_MINUTES = 60;

const confirmationPath = (b: Booking) => `/${b.locale === "en" ? "" : `${b.locale}/`}transfers/confirmation/${b.ref}`;

/**
 * Sends the customer to Dodo's payment page. Without keys the booking is
 * confirmed as unpaid (`mock_` reference) and every page says so.
 * Returns null when the payment page could not be opened.
 */
export async function startPayment(booking: Booking): Promise<{ redirectUrl: string } | null> {
  if (!dodoEnabled()) {
    const confirmed = await updateBooking(booking.ref, { status: "paid", paymentRef: `mock_${booking.ref}` });
    if (confirmed) queueNotification("booking_paid", ["email", "whatsapp"], confirmed);
    return { redirectUrl: confirmationPath(booking) };
  }
  try {
    const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
    const session = await createCheckout({
      ref: booking.ref,
      cents: Math.round(booking.amount * 100),
      email: booking.email,
      name: booking.customerName,
      returnUrl: `${site}${confirmationPath(booking)}`,
      expiresInMinutes: CHECKOUT_MINUTES,
    });
    await updateBooking(booking.ref, { paymentRef: session.sessionId, checkoutUrl: session.url });
    return { redirectUrl: session.url };
  } catch (err) {
    console.error(`[payment] checkout failed for ${booking.ref}:`, err);
    await updateBooking(booking.ref, { status: "cancelled", cancelledReason: "payment_declined" });
    return null;
  }
}

/** True while the customer may still finish (or has just finished) paying. */
export function awaitingPayment(b: Booking, now = Date.now()): boolean {
  return b.status === "pending" && Boolean(b.checkoutUrl) && now - Date.parse(b.createdAt) < CHECKOUT_MINUTES * 60_000;
}

/** What can still be sent back: one refund per booking, and only for money Dodo took. */
export function refundable(b: Booking): boolean {
  return paidOnline(b) && (b.refundStatus === undefined || b.refundStatus === "failed");
}

/**
 * Returns money to the customer. The refund is claimed in the database first,
 * so a double click or two tabs cannot send it twice.
 */
export async function refundBooking(ref: string, amount: number, reason: string): Promise<Booking | undefined> {
  const current = await getBooking(ref);
  if (!current || amount <= 0 || amount > current.amount) return undefined;
  const claimed = await updateBooking(ref, { refundStatus: "pending", refundAmount: amount }, { refundable: true });
  if (!claimed?.paymentRef) return undefined;
  try {
    const status = await createRefund({
      paymentId: claimed.paymentRef,
      cents: amount === claimed.amount ? undefined : Math.round(amount * 100),
      reason,
    });
    if (status === "failed") return await updateBooking(ref, { refundStatus: "failed" });
    return await updateBooking(ref, { status: "refunded", refundStatus: status === "succeeded" ? "succeeded" : "pending" });
  } catch (err) {
    console.error(`[payment] refund failed for ${ref}:`, err);
    // No clear answer: it stays "pending", so nobody sends the money a second time.
    if (err instanceof DodoError && !err.definite) return getBooking(ref);
    return updateBooking(ref, { refundStatus: "failed" });
  }
}

/** Applies a verified webhook. Dodo repeats events, so every step is safe to run twice. */
export async function applyDodoEvent({ type, data }: DodoEvent): Promise<void> {
  const paymentId = data.payment_id;
  if (!paymentId) return;

  if (type === "refund.succeeded" || type === "refund.failed") {
    const b = await getBookingByPayment(paymentId);
    if (!b) return;
    if (type === "refund.failed") {
      await updateBooking(b.ref, { refundStatus: "failed", status: b.status === "refunded" ? "cancelled" : b.status });
      return;
    }
    const sent = data.currency === "USD" && data.amount ? data.amount / 100 : undefined;
    await updateBooking(b.ref, { status: "refunded", refundStatus: "succeeded", refundAmount: b.refundAmount ?? sent });
    return;
  }

  // A failed attempt can be repeated on the same payment page, so only success changes a booking.
  if (type !== "payment.succeeded") return;
  const ref = data.metadata?.booking_ref;
  const b = typeof ref === "string" ? await getBooking(ref) : undefined;
  if (!b || b.paymentRef === paymentId) return;
  const ours = b.paymentRef?.startsWith("cks_") && (!data.checkout_session_id || data.checkout_session_id === b.paymentRef);
  if (!ours) {
    console.error(`[payment] ${paymentId} does not belong to the checkout of ${b.ref}`);
    await updateBooking(b.ref, { adminNote: note(b, `Dodo ${paymentId}: ზედმეტი გადახდა, შეამოწმეთ Dodo-ში.`) });
    return;
  }
  if (data.currency !== "USD" || (data.total_amount ?? 0) < Math.round(b.amount * 100)) {
    console.error(`[payment] ${paymentId} for ${b.ref} has a wrong amount`);
    await updateBooking(b.ref, { adminNote: note(b, `Dodo ${paymentId}: თანხა არ ემთხვევა, შეამოწმეთ Dodo-ში.`) });
    return;
  }
  const paid = await updateBooking(b.ref, { status: "paid", paymentRef: paymentId }, { status: "pending" });
  if (paid) {
    queueNotification("booking_paid", ["email", "whatsapp"], paid);
    return;
  }
  // Cancelled while the payment page was open: the money goes straight back.
  const late = await getBooking(b.ref);
  if (late && late.paymentRef !== paymentId && (late.status === "cancelled" || late.status === "refunded")) {
    await updateBooking(b.ref, { paymentRef: paymentId });
    await refundBooking(b.ref, b.amount, "Booking was cancelled before payment");
  }
}

const note = (b: Booking, line: string) =>
  b.adminNote?.includes(line) ? b.adminNote : [b.adminNote, line].filter(Boolean).join("\n");
