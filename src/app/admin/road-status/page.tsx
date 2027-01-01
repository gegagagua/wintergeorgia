import { Button } from "@/components/ui/button";
import { resorts } from "@/content/resorts";
import { roads } from "@/content/roads";
import { loadReports } from "@/lib/conditions";
import { dbEnabled } from "@/lib/db-enabled";
import { saveRoadStatus, saveSnow } from "../actions";
import { Flash, NoDatabase, Page, Panel, SelectInput, TextInput, type Notice } from "../ui";

export const dynamic = "force-dynamic";

const when = (iso: string) =>
  new Intl.DateTimeFormat("ka", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Tbilisi" }).format(new Date(iso));

export default async function ConditionsAdmin({ searchParams }: { searchParams: Promise<Notice> }) {
  const notice = await searchParams;
  const reports = dbEnabled() ? await loadReports() : null;
  return (
    <Page title="გზები და თოვლი" intro="გზის ჩანაწერი საიტზე 12 საათი ჩანს, თოვლისა და საბაგიროების კი 24 საათი. მერე თავად ქრება. ტემპერატურა, ქარი და პროგნოზი ავტომატურად ახლდება.">
      <Flash {...notice} />
      {reports === null ? (
        <NoDatabase />
      ) : (
        <>
          <Panel title="გზები">
            <p className="mb-4 max-w-2xl text-small text-ink-muted">
              „დახურულის“ შენახვისას ამ გზის დღევანდელი ჯავშნები „გაუქმებული“ გახდება. მგზავრებს თქვენ უკავშირდებით: ან ახალ თარიღზე თანხმდებით, ან თანხას „ჯავშნების“ გვერდიდან უბრუნებთ.
            </p>
            <div className="grid gap-4 lg:grid-cols-2">
              {roads.map((r) => {
                const last = reports.roads[r.slug];
                return (
                  <form key={r.slug} action={saveRoadStatus} className="rounded-md border border-line p-4">
                    <input type="hidden" name="roadSlug" value={r.slug} />
                    <p className="font-medium">{r.name.ka}</p>
                    <p className="mb-3 text-small text-ink-muted">{last ? `ბოლო ჩანაწერი: ${when(last.at)}` : "ჩანაწერი ჯერ არ არის"}</p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <SelectInput label="სტატუსი" name="status" defaultValue={last?.status ?? "open"}>
                        <option value="open">ღია</option>
                        <option value="limited">შეზღუდული</option>
                        <option value="closed">დახურული</option>
                      </SelectInput>
                      <SelectInput label="შეზღუდვა" name="restriction" defaultValue={last?.restriction ?? "none"}>
                        <option value="none">არ არის</option>
                        <option value="chains">ჯაჭვები საჭიროა</option>
                        <option value="4x4_only">მხოლოდ 4x4</option>
                        <option value="lorries_banned">სატვირთოებს ეკრძალება</option>
                      </SelectInput>
                    </div>
                    <Button type="submit" size="sm" className="mt-3">დადასტურება</Button>
                  </form>
                );
              })}
            </div>
          </Panel>
          <Panel title="თოვლი და საბაგიროები">
            <div className="grid gap-4 lg:grid-cols-2">
              {resorts.map((r) => {
                const last = reports.snow.find((x) => x.resort === r.slug);
                return (
                  <form key={r.slug} action={saveSnow} className="rounded-md border border-line p-4">
                    <input type="hidden" name="resort" value={r.slug} />
                    <p className="font-medium">{r.name.ka}</p>
                    <p className="mb-3 text-small text-ink-muted">{last ? `ბოლო ჩანაწერი: ${when(last.at)}` : "ჩანაწერი ჯერ არ არის"}</p>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      <TextInput label="მწვერვალზე, სმ" name="topCm" type="number" min={0} max={1000} defaultValue={last?.topCm} required />
                      <TextInput label="ძირში, სმ" name="baseCm" type="number" min={0} max={1000} defaultValue={last?.baseCm} required />
                      <TextInput label="ახალი 24 სთ, სმ" name="new24hCm" type="number" min={0} max={300} defaultValue={last?.new24hCm} required />
                      <TextInput label="ღია საბაგირო" name="liftsOpen" type="number" min={0} max={50} defaultValue={last?.liftsOpen} required />
                      <TextInput label="სულ საბაგირო" name="liftsTotal" type="number" min={0} max={50} defaultValue={last?.liftsTotal ?? r.liftsTotal} required />
                    </div>
                    <Button type="submit" size="sm" className="mt-3">შენახვა</Button>
                  </form>
                );
              })}
            </div>
          </Panel>
        </>
      )}
    </Page>
  );
}
