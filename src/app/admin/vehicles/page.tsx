import { asc, desc } from "drizzle-orm";
import { Button } from "@/components/ui/button";
import { dbEnabled } from "@/lib/db-enabled";
import { saveVehicle } from "../actions";
import { Check, Flash, NoDatabase, Page, Panel, SelectInput, TextArea, TextInput, VEHICLE_CLASS, type Notice } from "../ui";

export const dynamic = "force-dynamic";

type Vehicle = typeof import("@/db/schema").vehicles.$inferSelect;

export default async function VehiclesAdmin({ searchParams }: { searchParams: Promise<Notice> }) {
  const notice = await searchParams;
  const list = dbEnabled() ? await loadVehicles() : null;
  return (
    <Page title="მანქანები" intro="მანქანის დამატება, შეცვლა და დროებით გამორთვა. ჩართულ მანქანას ჯავშანზე მიამაგრებთ.">
      <Flash {...notice} />
      {list === null ? (
        <NoDatabase />
      ) : (
        <>
          <Panel title="ახალი მანქანა">
            <VehicleForm />
          </Panel>
          {list.map((v) => (
            <details key={v.id} className="rounded-lg border border-line bg-surface">
              <summary className="flex min-h-11 cursor-pointer flex-wrap items-center gap-x-4 gap-y-1 p-5">
                <span className="font-medium">{v.name}</span>
                <span className="text-small text-ink-muted">
                  {VEHICLE_CLASS[v.vehicleClass]} · {v.seats} ადგილი{v.plate ? ` · ${v.plate}` : ""}
                </span>
                <span className="text-small text-ink-muted">{v.active ? "ჩართული" : "გამორთული"}</span>
              </summary>
              <div className="border-t border-line p-5">
                <VehicleForm vehicle={v} />
              </div>
            </details>
          ))}
        </>
      )}
    </Page>
  );
}

async function loadVehicles() {
  const [{ db }, { vehicles }] = await Promise.all([import("@/db/client"), import("@/db/schema")]);
  return db.select().from(vehicles).orderBy(desc(vehicles.active), asc(vehicles.name));
}

function VehicleForm({ vehicle: v }: { vehicle?: Vehicle }) {
  return (
    <form action={saveVehicle} className="space-y-4">
      {v ? <input type="hidden" name="id" value={v.id} /> : null}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <TextInput label="მარკა და მოდელი" name="name" defaultValue={v?.name} required maxLength={80} />
        <SelectInput label="კლასი" name="vehicleClass" defaultValue={v?.vehicleClass ?? "sedan"}>
          {["sedan", "minivan", "suv4x4"].map((c) => (
            <option key={c} value={c}>{VEHICLE_CLASS[c]}</option>
          ))}
        </SelectInput>
        <TextInput label="სახელმწიფო ნომერი" name="plate" defaultValue={v?.plate ?? ""} maxLength={15} />
        <TextInput label="გამოშვების წელი" name="year" type="number" min={1980} max={2100} defaultValue={v?.year ?? ""} />
        <TextInput label="მგზავრის ადგილები" name="seats" type="number" min={1} max={60} defaultValue={v?.seats ?? 3} required />
      </div>
      <div className="flex flex-wrap gap-x-6">
        <Check label="4x4" name="has4x4" defaultChecked={v?.has4x4} />
        <Check label="ჯაჭვები" name="hasChains" defaultChecked={v?.hasChains} />
        <Check label="ზამთრის საბურავები" name="hasWinterTyres" defaultChecked={v?.hasWinterTyres} />
        <Check label="თხილამურის საბარგული" name="hasSkiRack" defaultChecked={v?.hasSkiRack} />
        <Check label="ბავშვის სავარძელი" name="hasChildSeat" defaultChecked={v?.hasChildSeat} />
        <Check label="ჩართულია" name="active" defaultChecked={v?.active ?? true} />
      </div>
      <TextArea label="შენიშვნა (მხოლოდ თქვენთვის)" name="notes" defaultValue={v?.notes ?? ""} maxLength={1000} />
      <Button type="submit">{v ? "ცვლილების შენახვა" : "მანქანის დამატება"}</Button>
    </form>
  );
}
