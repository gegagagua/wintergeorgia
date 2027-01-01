import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getBooking, updateBooking } from "@/lib/booking-store";
import { refundable, refundBooking } from "@/lib/payment";
import { refundForCancellation } from "@/lib/pricing";
import { callerKey, rateLimit } from "@/lib/rate-limit";

const cancelSchema = z.object({ email: z.string().email() });

/**
 * Cancellation policy: free ≥24h before departure, 50% penalty within 24h,
 * always free if a road closure caused the cancellation. Closures and flight
 * delays are confirmed in the admin: a reason sent by the caller is not proof.
 * (docs/04-transfers.md — rules that create trust)
 *
 * Money moves here, so the reference alone is not enough: the caller must
 * also know the email the booking was made with.
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ ref: string }> },
) {
  const limit = rateLimit(callerKey(request, "cancel"), { max: 5, windowMs: 60_000 });
  if (!limit.ok) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  const parsed = cancelSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });

  const { ref } = await params;
  const b = await getBooking(ref);
  if (!b || b.email.toLowerCase() !== parsed.data.email.toLowerCase()) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  if (b.status !== "paid" && b.status !== "pending" && b.status !== "assigned") {
    return NextResponse.json({ error: "not_cancellable", status: b.status }, { status: 409 });
  }
  const cancelled = await updateBooking(ref, { status: "cancelled", cancelledReason: "customer_request" }, { status: b.status });
  if (!cancelled) return NextResponse.json({ error: "not_cancellable" }, { status: 409 });

  const hoursUntil = (Date.parse(`${b.travelDate}T${b.travelTime}:00+04:00`) - Date.now()) / 3_600_000;
  const due = refundable(cancelled) ? refundForCancellation(b.amount, hoursUntil, undefined) : 0;
  const result = due > 0 ? await refundBooking(ref, due, "Cancelled by the customer") : cancelled;
  return NextResponse.json({ ref, refundUsd: due, refundStatus: result?.refundStatus, status: result?.status });
}
