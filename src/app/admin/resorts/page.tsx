import { Button } from "@/components/ui/button";
import type { Resort } from "@/content/types";
import { loadResorts } from "@/lib/content";
import { dbEnabled } from "@/lib/db-enabled";
import { highlightsToText, liftsToText } from "@/lib/resort-form";
import { saveResort } from "../content-actions";
import { Flash, NoDatabase, Page, SelectInput, TextArea, TextInput, Trilingual, type Notice } from "../ui";

export const dynamic = "force-dynamic";

const TEXTS = [
  ["bestFor", "ვისთვისაა"],
  ["bestTime", "საუკეთესო დრო"],
  ["apresSki", "საღამოს გართობა"],
  ["gearTips", "აღჭურვილობა"],
  ["nearbyTowns", "ახლომდებარე ადგილები"],
  ["parkingNote", "პარკინგი"],
] as const;

export default async function ResortsAdmin({ searchParams }: { searchParams: Promise<Notice> }) {
  const notice = await searchParams;
  const list = dbEnabled() ? await loadResorts() : null;
  return (
    <Page
      title="კურორტები"
      intro="კურორტის გვერდის ციფრები, სეზონის თარიღები და ტექსტები. ტექსტში ფასი ასე ჩაწერეთ: {pass.visitor}, {pass.day}, {pass.week}, {pass.rental}, {pass.season}. საიტი ფასების ცხრილიდან თვითონ ჩასვამს."
    >
      <Flash {...notice} />
      {list === null ? (
        <NoDatabase />
      ) : (
        list.map((r) => (
          <details key={r.slug} className="rounded-lg border border-line bg-surface">
            <summary className="flex min-h-11 cursor-pointer flex-wrap items-center gap-x-4 p-5">
              <span className="font-medium">{r.name.ka}</span>
              <span className="text-small text-ink-muted">
                {r.altMinM}–{r.altMaxM} მ · {r.liftsTotal} საბაგირო · {r.seasonFrom} – {r.seasonTo}
              </span>
            </summary>
            <div className="border-t border-line p-5">
              <ResortForm resort={r} />
            </div>
          </details>
        ))
      )}
    </Page>
  );
}

function ResortForm({ resort: r }: { resort: Resort }) {
  // Two empty slots for new questions.
  const faqs = [...(r.faqs ?? []), undefined, undefined];
  return (
    <form action={saveResort} className="space-y-6">
      <input type="hidden" name="resort" value={r.slug} />
      <input type="hidden" name="faqCount" value={faqs.length} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <TextInput label="ქვედა სიმაღლე, მ" name="altitudeMinM" type="number" min={0} max={6000} defaultValue={r.altMinM} required />
        <TextInput label="ზედა სიმაღლე, მ" name="altitudeMaxM" type="number" min={0} max={6000} defaultValue={r.altMaxM} required />
        <TextInput label="ტრასები, კმ" name="slopeKm" type="number" min={0} step="any" defaultValue={r.slopeKm ?? ""} />
        <TextInput label="საბაგიროები" name="liftsTotal" type="number" min={0} max={100} defaultValue={r.liftsTotal} required />
        <TextInput label="სეზონის დასაწყისი" name="seasonFrom" type="date" defaultValue={r.seasonFrom} required />
        <TextInput label="სეზონის დასასრული" name="seasonTo" type="date" defaultValue={r.seasonTo} required />
        <SelectInput label="სეზონის სტატუსი" name="seasonState" defaultValue={r.seasonOverride?.state ?? "auto"}>
          <option value="auto">თარიღების მიხედვით</option>
          <option value="open">ღიაა</option>
          <option value="preseason">ჯერ არ გახსნილა</option>
          <option value="closed">დახურულია</option>
        </SelectInput>
      </div>
      <Trilingual label="სტატუსის მიზეზი (თუ თარიღებს არ მიჰყვება)" name="note" value={r.seasonOverride?.note} maxLength={200} />
      <Trilingual label="აღწერა" name="description" value={r.description} rows={5} maxLength={2000} required />
      <Trilingual label="რატომ ღირს (თითო სტრიქონი თითო პუნქტია)" name="highlights" value={highlightsToText(r.highlights)} rows={5} />
      {TEXTS.map(([name, label]) => (
        <Trilingual key={name} label={label} name={name} value={r[name]} rows={4} maxLength={3000} required={name === "bestFor"} />
      ))}
      <TextArea
        label="საბაგიროები: სახელი | chair, gondola, surface, conveyor ან cable_car | ადამიანი საათში | საათები"
        name="lifts"
        rows={6}
        defaultValue={liftsToText(r.lifts)}
      />
      <details>
        <summary className="cursor-pointer text-small font-medium">კითხვები და პასუხები ({r.faqs?.length ?? 0})</summary>
        <p className="mt-2 text-small text-ink-muted">წასაშლელად კითხვაც და პასუხიც სამივე ენაზე გაასუფთავეთ.</p>
        <div className="mt-4 space-y-6">
          {faqs.map((f, i) => (
            <div key={i} className="space-y-3 rounded-md border border-line p-4">
              <Trilingual label={f ? `კითხვა ${i + 1}` : "ახალი კითხვა"} name={`q${i}`} value={f?.q} maxLength={300} />
              <Trilingual label="პასუხი" name={`a${i}`} value={f?.a} rows={3} maxLength={2000} />
            </div>
          ))}
        </div>
      </details>
      <Button type="submit" size="sm">შენახვა</Button>
    </form>
  );
}
