import { eq } from "drizzle-orm";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { paidOnline } from "@/lib/booking-labels";
import { listBookings, type Booking } from "@/lib/booking-store";
import { dbEnabled } from "@/lib/db-enabled";
import { money } from "@/lib/money";
import { refundable } from "@/lib/payment";
import { refundForCancellation } from "@/lib/pricing";
import { refundPayment, saveBooking } from "../actions";
import { BOOKING_STATUS, Check, Flash, Page, SelectInput, TextArea, TextInput, VEHICLE_CLASS, type Notice } from "../ui";

export const dynamic = "force-dynamic";

export default async function BookingsAdmin({ searchParams }: { searchParams: Promise<Notice> }) {
  const [notice, bookings, vehicles] = await Promise.all([searchParams, listBookings(), activeVehicles()]);
  return (
    <Page title="ჯავშნები" intro="სტატუსის შეცვლა თანხას თავისით არ აბრუნებს. ბარათით გადახდილი ჯავშნის თანხა ცალკე ღილაკით ბრუნდება.">
      <Flash {...notice} />
      {bookings.length === 0 ? (
        <EmptyState title="ჯავშნები ჯერ არ არის" description="საიტზე გაკეთებული ჯავშნები აქ გამოჩნდება." />
      ) : (
        bookings.map((b) => (
          <details key={b.ref} className="rounded-lg border border-line bg-surface">
            <summary className="flex min-h-11 cursor-pointer flex-wrap items-center gap-x-4 gap-y-1 p-5">
              <span className="font-mono text-small">{b.ref}</span>
              <span className="font-medium">{b.customerName}</span>
              <span className="text-small tabular text-ink-muted">
                {b.routeSlug} · {b.travelDate} {b.travelTime} · {money(b.amount, b.currency)}
              </span>
              <span className="text-small">{b.status === "paid" && !paidOnline(b) ? "დადასტურებული, გადაუხდელი" : BOOKING_STATUS[b.status]}</span>
              {b.status === "cancelled" && refundable(b) ? <span className="text-small font-medium">თანხა ჯერ არ დაბრუნებულა</span> : null}
            </summary>
            <div className="grid gap-6 border-t border-line p-5 lg:grid-cols-2">
              <dl className="grid grid-cols-2 gap-3 text-small">
                <Row label="ტელეფონი"><a className="text-link" href={`tel:${b.phone}`}>{b.phone}</a></Row>
                <Row label="ელფოსტა"><a className="text-link" href={`mailto:${b.email}`}>{b.email}</a></Row>
                <Row label="მანქანის კლასი">{VEHICLE_CLASS[b.vehicleClass]}</Row>
                <Row label="მგზავრები">{b.pax}</Row>
                <Row label="ბარგი / თხილამური">{b.luggage} / {b.skiCount}</Row>
                <Row label="აყვანის ადგილი">{b.pickupAddress ?? "არ მიუთითებია"}</Row>
                <Row label="გადახდა">{paymentLine(b)}</Row>
                <Row label="ფრენა">{b.flightNo ?? "არ მიუთითებია"}</Row>
                <Row label="დანამატები">
                  {[
                    b.extras.childSeat && "ბავშვის სავარძელი",
                    b.extras.skiRack && "თხილამურის საბარგული",
                    b.extras.returnLeg && "უკან დაბრუნება",
                  ].filter(Boolean).join(", ") || "არა"}
                </Row>
              </dl>
              <form action={saveBooking} className="space-y-4">
                <input type="hidden" name="ref" value={b.ref} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <SelectInput label="სტატუსი" name="status" defaultValue={b.status}>
                    {Object.entries(BOOKING_STATUS).map(([k, label]) => (
                      <option key={k} value={k}>{label}</option>
                    ))}
                  </SelectInput>
                  <SelectInput label="მანქანა" name="vehicleId" defaultValue={b.vehicleId ?? ""}>
                    <option value="">არ არის მიმაგრებული</option>
                    {vehicles
                      .filter((v) => v.active || v.id === b.vehicleId)
                      .map((v) => (
                        <option key={v.id} value={v.id}>{v.name}{v.plate ? ` · ${v.plate}` : ""}</option>
                      ))}
                  </SelectInput>
                </div>
                <TextArea label="შენიშვნა (მხოლოდ თქვენთვის)" name="adminNote" defaultValue={b.adminNote ?? ""} maxLength={1000} />
                <Button type="submit">ჯავშნის შენახვა</Button>
              </form>
              {refundable(b) ? (
                <form action={refundPayment} className="space-y-3 border-t border-line pt-4 lg:col-span-2">
                  <input type="hidden" name="ref" value={b.ref} />
                  <p className="max-w-2xl text-small text-ink-muted">
                    თანხა მგზავრის ბარათზე დაბრუნდება და ჯავშანი დაიხურება. ერთ ჯავშანზე თანხა ერთხელ ბრუნდება. წესი: გასვლამდე 24 საათით ადრე ან დაკეტილ გზაზე სრულად, სხვა დროს 50%.
                  </p>
                  <div className="flex flex-wrap items-end gap-4">
                    <TextInput label="დასაბრუნებელი თანხა, $" name="amount" type="number" min={1} max={b.amount} step={1} defaultValue={dueRefund(b)} required />
                    <Check label="ვადასტურებ დაბრუნებას" name="sure" required />
                    <Button type="submit" variant="outline">თანხის დაბრუნება</Button>
                  </div>
                </form>
              ) : null}
            </div>
          </details>
        ))
      )}
    </Page>
  );
}

const REFUND = { pending: "ბრუნდება", succeeded: "დაბრუნდა", failed: "ვერ დაბრუნდა" } as const;

function paymentLine(b: Booking): string {
  if (b.refundStatus) return `${money(b.refundAmount ?? b.amount, b.currency)} ${REFUND[b.refundStatus]}`;
  if (paidOnline(b)) return "გადახდილია ბარათით (Dodo)";
  return b.status === "pending" ? "ველოდებით გადახდას" : "ონლაინ არ გადაუხდია";
}

function dueRefund(b: Booking): number {
  const hours = (Date.parse(`${b.travelDate}T${b.travelTime}:00+04:00`) - Date.now()) / 3_600_000;
  return refundForCancellation(b.amount, hours, b.cancelledReason?.startsWith("road_closed") ? "road_closed" : undefined);
}

async function activeVehicles() {
  if (!dbEnabled()) return [];
  const [{ db }, s] = await Promise.all([import("@/db/client"), import("@/db/schema")]);
  const [active, assigned] = await Promise.all([
    db.select().from(s.vehicles).where(eq(s.vehicles.active, true)),
    db.selectDistinctOn([s.vehicles.id], { vehicle: s.vehicles }).from(s.vehicles).innerJoin(s.bookings, eq(s.bookings.vehicleId, s.vehicles.id)),
  ]);
  return [...new Map([...active, ...assigned.map((a) => a.vehicle)].map((v) => [v.id, v])).values()];
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-ink-muted">{label}</dt>
      <dd className="mt-0.5 break-words">{children}</dd>
    </div>
  );
}
