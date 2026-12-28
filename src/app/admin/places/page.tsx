import { asc, eq } from "drizzle-orm";
import { Button } from "@/components/ui/button";
import { resorts } from "@/content/resorts";
import { dbEnabled } from "@/lib/db-enabled";
import { categoryName, PLACE_CATEGORIES } from "@/lib/section-names";
import { savePlace } from "../content-actions";
import { Check, Flash, NoDatabase, Page, Panel, SelectInput, TextInput, Trilingual, type Notice } from "../ui";

export const dynamic = "force-dynamic";

async function load() {
  const [{ db }, s] = await Promise.all([import("@/db/client"), import("@/db/schema")]);
  return db
    .select({ p: s.places, resort: s.resorts.slug })
    .from(s.places)
    .innerJoin(s.resorts, eq(s.resorts.id, s.places.resortId))
    .orderBy(asc(s.resorts.slug), asc(s.places.slug));
}
type Row = Awaited<ReturnType<typeof load>>[number];

export default async function PlacesAdmin({ searchParams }: { searchParams: Promise<Notice> }) {
  const notice = await searchParams;
  const rows = dbEnabled() ? await load() : null;
  return (
    <Page title="ადგილები" intro="რესტორნები, სკოლები, ქირავნობა და გართობა კურორტებზე. ტელეფონი მხოლოდ მაშინ ჩაწერეთ, როცა ნომერი შემოწმებულია.">
      <Flash {...notice} />
      {rows === null ? (
        <NoDatabase />
      ) : (
        <>
          <Panel>
            <details>
              <summary className="cursor-pointer font-medium">ახალი ადგილი</summary>
              <PlaceForm />
            </details>
          </Panel>
          <Panel title="ყველა ადგილი">
            {rows.length === 0 ? <p className="text-small text-ink-muted">ჯერ არაფერია.</p> : null}
            {rows.map((row) => (
              <details key={row.p.id} className="border-t border-line py-3 first-of-type:border-t-0">
                <summary className="cursor-pointer">
                  {row.p.nameI18n.ka}{" "}
                  <span className="text-small text-ink-muted">
                    {categoryName(row.p.category, "ka")} · {row.p.published ? "საიტზე ჩანს" : "დამალული"}
                    {row.p.phone ? "" : " · ტელეფონი აკლია"}
                  </span>
                </summary>
                <PlaceForm row={row} />
              </details>
            ))}
          </Panel>
        </>
      )}
    </Page>
  );
}

function PlaceForm({ row }: { row?: Row }) {
  const p = row?.p;
  return (
    <form action={savePlace} className="mt-4 space-y-4">
      {p ? <input type="hidden" name="placeId" value={p.id} /> : null}
      <Trilingual label="სახელი" name="name" value={p?.nameI18n} maxLength={120} required />
      <Trilingual label="აღწერა" name="description" value={p?.descriptionI18n} rows={4} maxLength={2000} required />
      <Trilingual label="სამუშაო საათები" name="hours" value={p?.hours} maxLength={120} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <SelectInput label="კურორტი" name="resort" defaultValue={row?.resort ?? "gudauri"}>
          {resorts.map((r) => <option key={r.slug} value={r.slug}>{r.name.ka}</option>)}
        </SelectInput>
        <SelectInput label="ტიპი" name="category" defaultValue={p?.category ?? "restaurant"}>
          {PLACE_CATEGORIES.map((c) => <option key={c} value={c}>{categoryName(c, "ka")}</option>)}
        </SelectInput>
        <TextInput label="ფასი იწყება, ₾" name="priceFromTetri" type="number" min={0} defaultValue={p?.priceFromTetri == null ? "" : p.priceFromTetri / 100} />
        <TextInput label="ტელეფონი" name="phone" type="tel" defaultValue={p?.phone ?? ""} />
        <TextInput label="დაჯავშნის ბმული" name="bookingUrl" type="url" defaultValue={p?.bookingUrl ?? ""} />
        <TextInput label="მახასიათებლები, მძიმით" name="tags" defaultValue={p?.tags?.join(", ") ?? ""} maxLength={300} />
      </div>
      <div className="flex flex-wrap items-center gap-5">
        <Check label="საიტზე ჩანს" name="published" defaultChecked={p?.published ?? true} />
        <Button type="submit" size="sm">შენახვა</Button>
      </div>
    </form>
  );
}
