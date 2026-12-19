import { asc, eq, gte, isNull, or } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { Button } from "@/components/ui/button";
import { routes as bundled } from "@/content/routes";
import { tbilisiDate } from "@/lib/dates";
import { dbEnabled } from "@/lib/db-enabled";
import { createPoint, createRoute, saveRoute } from "../actions";
import { Check, Flash, NoDatabase, Page, Panel, SelectInput, TextArea, TextInput, VEHICLE_CLASS, type Notice } from "../ui";

export const dynamic = "force-dynamic";

const REGIONS = {
  "from-tbilisi": "თბილისიდან",
  "from-airports": "აეროპორტებიდან",
  svaneti: "სვანეთი",
  adjara: "აჭარა",
  "cross-country": "საქართველოს გასწვრივ",
};

export default async function RoutesAdmin({ searchParams }: { searchParams: Promise<Notice> }) {
  const notice = await searchParams;
  const data = dbEnabled() ? await load() : null;
  return (
    <Page title="როუტები და ფასები" intro="შენახული ფასი საიტზე მაშინვე ჩანს. ძველი ფასები ისტორიაში რჩება, უკვე გაკეთებულ ჯავშნებს ცვლილება არ ეხება.">
      <Flash {...notice} />
      {data === null ? (
        <NoDatabase />
      ) : (
        <>
          {data.routes.map(({ route, from, to }) => {
            const prices = data.prices.filter((p) => p.routeId === route.id);
            const copy = route.descriptionI18n ?? bundled.find((b) => b.slug === route.slug)?.description;
            return (
              <details key={route.id} className="rounded-lg border border-line bg-surface">
                <summary className="flex min-h-11 cursor-pointer flex-wrap items-center gap-x-4 gap-y-1 p-5">
                  <span className="font-medium">{from.ka ?? from.en} → {to.ka ?? to.en}</span>
                  <span className="text-small tabular text-ink-muted">
                    {prices.map((p) => `${VEHICLE_CLASS[p.vehicleClass]} ${p.priceTetri / 100} ₾`).join(" · ") || "ფასი არ არის"}
                  </span>
                  <span className="text-small text-ink-muted">{route.active ? "საიტზე ჩანს" : "დამალულია"}</span>
                </summary>
                <form action={saveRoute} className="space-y-5 border-t border-line p-5">
                  <input type="hidden" name="id" value={route.id} />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <TextInput label="მანძილი, კმ" name="distanceKm" type="number" min={1} max={2000} defaultValue={Math.round(Number(route.distanceKm ?? 0))} required />
                    <TextInput label="დრო, წუთი" name="durationMin" type="number" min={5} max={2000} defaultValue={route.durationMin ?? ""} required />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {(["shared", "sedan", "minivan", "suv4x4"] as const).map((vc) => {
                      const p = prices.find((x) => x.vehicleClass === vc);
                      return (
                        <fieldset key={vc} className="rounded-md border border-line p-3">
                          <legend className="px-1 text-small">{VEHICLE_CLASS[vc]}</legend>
                          <div className="grid grid-cols-2 gap-2">
                            <TextInput label="ფასი, ₾" name={`price_${vc}`} type="number" min={1} max={20000} defaultValue={p ? p.priceTetri / 100 : ""} />
                            <TextInput label="მგზავრი" name={`pax_${vc}`} type="number" min={1} max={60} defaultValue={p?.maxPax ?? ""} />
                          </div>
                        </fieldset>
                      );
                    })}
                  </div>
                  <div className="grid gap-4 lg:grid-cols-3">
                    <TextArea label="აღწერა ქართულად" name="descriptionKa" defaultValue={copy?.ka ?? ""} maxLength={2000} />
                    <TextArea label="აღწერა ინგლისურად" name="descriptionEn" defaultValue={copy?.en ?? ""} maxLength={2000} />
                    <TextArea label="აღწერა რუსულად" name="descriptionRu" defaultValue={copy?.ru ?? ""} maxLength={2000} />
                  </div>
                  <div className="flex flex-wrap gap-x-6">
                    <Check label="4x4 აუცილებელია" name="requires4x4" defaultChecked={route.requires4x4} />
                    <Check label="ყოველდღიური შატლი" name="isScheduled" defaultChecked={route.isScheduled} />
                    <Check label="საიტზე ჩანს" name="active" defaultChecked={route.active} />
                  </div>
                  <Button type="submit">როუტის შენახვა</Button>
                </form>
              </details>
            );
          })}

          <Panel title="ახალი როუტი">
            <form action={createRoute} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {(["fromPointId", "toPointId"] as const).map((name) => (
                  <SelectInput key={name} label={name === "fromPointId" ? "საიდან" : "სად"} name={name} required>
                    {data.points.map((p) => (
                      <option key={p.id} value={p.id}>{p.nameI18n.ka ?? p.nameI18n.en}</option>
                    ))}
                  </SelectInput>
                ))}
                <SelectInput label="ჯგუფი" name="region">
                  {Object.entries(REGIONS).map(([k, label]) => (
                    <option key={k} value={k}>{label}</option>
                  ))}
                </SelectInput>
                <TextInput label="მანძილი, კმ" name="distanceKm" type="number" min={1} max={2000} required />
                <TextInput label="დრო, წუთი" name="durationMin" type="number" min={5} max={2000} required />
              </div>
              <p className="text-small text-ink-muted">ახალი როუტი ჯერ დამალულია. შეავსეთ ფასი და აღწერა, მერე მონიშნეთ „საიტზე ჩანს“.</p>
              <Button type="submit">როუტის დამატება</Button>
            </form>
          </Panel>

          <Panel title="ახალი პუნქტი">
            <form action={createPoint} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <TextInput label="ქართულად" name="ka" required maxLength={80} />
                <TextInput label="ინგლისურად" name="en" required maxLength={80} />
                <TextInput label="რუსულად" name="ru" required maxLength={80} />
                <TextInput label="მისამართი URL-ში (მაგ. kutaisi)" name="slug" required maxLength={60} pattern="[a-z0-9]+(-[a-z0-9]+)*" />
                <SelectInput label="ტიპი" name="kind">
                  <option value="city">ქალაქი</option>
                  <option value="airport">აეროპორტი</option>
                  <option value="station">სადგური</option>
                </SelectInput>
              </div>
              <Button type="submit">პუნქტის დამატება</Button>
            </form>
          </Panel>
        </>
      )}
    </Page>
  );
}

async function load() {
  const [{ db }, s] = await Promise.all([import("@/db/client"), import("@/db/schema")]);
  const fromPoint = alias(s.points, "from_point");
  const toPoint = alias(s.points, "to_point");
  const [routes, prices, points] = await Promise.all([
    db
      .select({ route: s.routes, from: fromPoint.nameI18n, to: toPoint.nameI18n })
      .from(s.routes)
      .innerJoin(fromPoint, eq(fromPoint.id, s.routes.fromPointId))
      .innerJoin(toPoint, eq(toPoint.id, s.routes.toPointId))
      .orderBy(asc(s.routes.createdAt), asc(s.routes.slug)),
    db
      .select()
      .from(s.routePrices)
      .where(or(isNull(s.routePrices.validTo), gte(s.routePrices.validTo, tbilisiDate()))),
    db.select().from(s.points).orderBy(asc(s.points.slug)),
  ]);
  return { routes, prices, points };
}
