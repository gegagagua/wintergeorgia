import { eq } from "drizzle-orm";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { listBookings } from "@/lib/booking-store";
import { dbEnabled } from "@/lib/db-enabled";
import { saveBooking } from "../actions";
import { BOOKING_STATUS, Flash, Page, SelectInput, TextArea, VEHICLE_CLASS, type Notice } from "../ui";

export const dynamic = "force-dynamic";

export default async function BookingsAdmin({ searchParams }: { searchParams: Promise<Notice> }) {
  const [notice, bookings, vehicles] = await Promise.all([searchParams, listBookings(), activeVehicles()]);
  return (
    <Page title="ჯავშნები" intro="სტატუსის შეცვლა თანხას თავისით არ აბრუნებს, დაბრუნება ბანკის სისტემიდან კეთდება.">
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
                {b.routeSlug} · {b.travelDate} {b.travelTime} · {b.amountGel} ₾
              </span>
              <span className="text-small">{BOOKING_STATUS[b.status]}</span>
            </summary>
            <div className="grid gap-6 border-t border-line p-5 lg:grid-cols-2">
              <dl className="grid grid-cols-2 gap-3 text-small">
                <Row label="ტელეფონი"><a className="text-primary" href={`tel:${b.phone}`}>{b.phone}</a></Row>
                <Row label="ელფოსტა"><a className="text-primary" href={`mailto:${b.email}`}>{b.email}</a></Row>
                <Row label="მანქანის კლასი">{VEHICLE_CLASS[b.vehicleClass]}</Row>
                <Row label="მგზავრები">{b.pax}</Row>
                <Row label="ბარგი / თხილამური">{b.luggage} / {b.skiCount}</Row>
                <Row label="აყვანის ადგილი">{b.pickupAddress ?? "არ მიუთითებია"}</Row>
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
            </div>
          </details>
        ))
      )}
    </Page>
  );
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
