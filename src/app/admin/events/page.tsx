import { asc, desc, eq } from "drizzle-orm";
import { Button } from "@/components/ui/button";
import { resorts } from "@/content/resorts";
import { tbilisiIso } from "@/lib/content";
import { dbEnabled } from "@/lib/db-enabled";
import { categoryName, EVENT_CATEGORIES } from "@/lib/section-names";
import { saveEvent } from "../content-actions";
import { Check, Flash, NoDatabase, Page, Panel, SelectInput, TextInput, Trilingual, type Notice } from "../ui";

export const dynamic = "force-dynamic";

const STATUS = { draft: "დამალული", pending: "ელოდება თქვენს გადაწყვეტილებას", published: "გამოქვეყნებული", past: "დამალული" } as const;

async function load() {
  const [{ db }, s] = await Promise.all([import("@/db/client"), import("@/db/schema")]);
  const [events, routes] = await Promise.all([
    db
      .select({ e: s.events, resort: s.resorts.slug })
      .from(s.events)
      .leftJoin(s.resorts, eq(s.resorts.id, s.events.resortId))
      .orderBy(desc(s.events.startsAt))
      .limit(200),
    db.select({ id: s.routes.id, slug: s.routes.slug }).from(s.routes).where(eq(s.routes.active, true)).orderBy(asc(s.routes.slug)),
  ]);
  // What needs a decision comes first.
  return { events: [...events.filter((x) => x.e.status === "pending"), ...events.filter((x) => x.e.status !== "pending")], routes };
}
type Loaded = Awaited<ReturnType<typeof load>>;

const input = (at: Date | null | undefined) => (at ? tbilisiIso(at).slice(0, 16) : "");

export default async function EventsAdmin({ searchParams }: { searchParams: Promise<Notice> }) {
  const notice = await searchParams;
  const data = dbEnabled() ? await load() : null;
  return (
    <Page title="ღონისძიებები" intro="დრო თბილისისაა. დასრულებული ღონისძიება საიტიდან თავისით ქრება. ორგანიზატორების გამოგზავნილი ღონისძიება მხოლოდ თქვენი გამოქვეყნების შემდეგ გამოჩნდება.">
      <Flash {...notice} />
      {data === null ? (
        <NoDatabase />
      ) : (
        <>
          <Panel>
            <details>
              <summary className="cursor-pointer font-medium">ახალი ღონისძიება</summary>
              <EventForm routes={data.routes} />
            </details>
          </Panel>
          <Panel title="ყველა ღონისძიება">
            {data.events.length === 0 ? <p className="text-small text-ink-muted">ჯერ არაფერია.</p> : null}
            {data.events.map((row) => (
              <details key={row.e.id} className="border-t border-line py-3 first-of-type:border-t-0">
                <summary className="cursor-pointer">
                  {row.e.titleI18n.ka || row.e.titleI18n.en}{" "}
                  <span className="text-small text-ink-muted">
                    {input(row.e.startsAt).slice(0, 10)} · {STATUS[row.e.status]}
                  </span>
                </summary>
                <EventForm row={row} routes={data.routes} />
              </details>
            ))}
          </Panel>
        </>
      )}
    </Page>
  );
}

function EventForm({ row, routes }: { row?: Loaded["events"][number]; routes: Loaded["routes"] }) {
  const e = row?.e;
  return (
    <form action={saveEvent} className="mt-4 space-y-4">
      {e ? <input type="hidden" name="eventId" value={e.id} /> : null}
      {e?.submittedBy ? (
        <p className="text-small text-ink-muted">
          გამოგზავნა: {e.submittedBy.name}, {e.submittedBy.email}
          {e.submittedBy.phone ? `, ${e.submittedBy.phone}` : ""}
        </p>
      ) : null}
      <Trilingual label="სახელი" name="title" value={e?.titleI18n} maxLength={140} required />
      <Trilingual label="აღწერა" name="body" value={e?.bodyI18n} rows={5} maxLength={4000} required />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <SelectInput label="კურორტი" name="resort" defaultValue={row?.resort ?? "gudauri"}>
          {resorts.map((r) => <option key={r.slug} value={r.slug}>{r.name.ka}</option>)}
        </SelectInput>
        <SelectInput label="ტიპი" name="category" defaultValue={e?.category ?? "festival"}>
          {EVENT_CATEGORIES.map((c) => <option key={c} value={c}>{categoryName(c, "ka")}</option>)}
        </SelectInput>
        <TextInput label="დაწყება" name="startsAt" type="datetime-local" defaultValue={input(e?.startsAt)} required />
        <TextInput label="დასრულება" name="endsAt" type="datetime-local" defaultValue={input(e?.endsAt)} />
        <TextInput label="ბილეთის ფასი, ₾" name="ticketPriceTetri" type="number" min={0} defaultValue={e?.ticketPriceTetri == null ? "" : e.ticketPriceTetri / 100} />
        <TextInput label="ბილეთის ბმული" name="ticketUrl" type="url" defaultValue={e?.ticketUrl ?? ""} />
        <SelectInput label="ტრანსფერი" name="routeId" defaultValue={e?.routeId ?? ""}>
          <option value="">არ არის მითითებული</option>
          {routes.map((r) => <option key={r.id} value={r.id}>{r.slug}</option>)}
        </SelectInput>
        <div className="flex items-end"><Check label="გამორჩეული" name="featured" defaultChecked={e?.featured} /></div>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" name="status" value="published" size="sm">{e?.status === "published" ? "შენახვა" : "გამოქვეყნება"}</Button>
        <Button type="submit" name="status" value="draft" size="sm" variant="outline">{e?.status === "published" ? "დამალვა" : "შენახვა დამალულად"}</Button>
      </div>
    </form>
  );
}
