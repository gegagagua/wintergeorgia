import { asc, eq } from "drizzle-orm";
import { Button } from "@/components/ui/button";
import { resorts } from "@/content/resorts";
import { dbEnabled } from "@/lib/db-enabled";
import { saveWebcam } from "../content-actions";
import { Check, Flash, NoDatabase, Page, Panel, SelectInput, TextInput, type Notice } from "../ui";

export const dynamic = "force-dynamic";

async function load() {
  const [{ db }, s] = await Promise.all([import("@/db/client"), import("@/db/schema")]);
  return db
    .select({ w: s.webcams, resort: s.resorts.slug })
    .from(s.webcams)
    .innerJoin(s.resorts, eq(s.resorts.id, s.webcams.resortId))
    .orderBy(asc(s.webcams.name));
}
type Row = Awaited<ReturnType<typeof load>>[number];

export default async function WebcamsAdmin({ searchParams }: { searchParams: Promise<Notice> }) {
  const notice = await searchParams;
  const rows = dbEnabled() ? await load() : null;
  return (
    <Page title="კამერები" intro="საიტი კამერის გვერდზე ბმულს აჩვენებს. შენახვამდე ბმული გახსენით და დარწმუნდით, რომ კამერის მფლობელი ბმულის გამოქვეყნებას არ კრძალავს.">
      <Flash {...notice} />
      {rows === null ? (
        <NoDatabase />
      ) : (
        <>
          <Panel title="ახალი კამერა"><WebcamForm /></Panel>
          {rows.map((row) => (
            <Panel key={row.w.id} title={row.w.name}><WebcamForm row={row} /></Panel>
          ))}
        </>
      )}
    </Page>
  );
}

function WebcamForm({ row }: { row?: Row }) {
  const w = row?.w;
  return (
    <form action={saveWebcam} className="space-y-4">
      {w ? <input type="hidden" name="webcamId" value={w.id} /> : null}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <SelectInput label="კურორტი" name="resort" defaultValue={row?.resort ?? "gudauri"}>
          {resorts.map((r) => <option key={r.slug} value={r.slug}>{r.name.ka}</option>)}
        </SelectInput>
        <TextInput label="სახელი" name="name" defaultValue={w?.name} maxLength={80} required />
        <TextInput label="ბმული" name="url" type="url" defaultValue={w?.url} required />
        <TextInput label="კამერის მფლობელი" name="attribution" defaultValue={w?.attribution} maxLength={80} required />
        <TextInput label="სიმაღლე, მ" name="elevationM" type="number" min={0} max={6000} defaultValue={w?.elevationM ?? ""} />
      </div>
      <div className="flex flex-wrap items-center gap-5">
        <Check label="საიტზე ჩანს" name="published" defaultChecked={w?.published ?? true} />
        <Button type="submit" size="sm">შენახვა</Button>
      </div>
    </form>
  );
}
