import { Button } from "@/components/ui/button";
import { resorts } from "@/content/resorts";
import type { Price } from "@/content/types";
import { loadPrices } from "@/lib/content";
import { tbilisiDate } from "@/lib/dates";
import { dbEnabled } from "@/lib/db-enabled";
import { savePrice } from "../content-actions";
import { Flash, NoDatabase, Page, Panel, TextInput, type Notice } from "../ui";

export const dynamic = "force-dynamic";

/** The season people are asking about: from July it is the coming winter. */
function currentSeason(): string {
  const [year, month] = tbilisiDate().split("-").map(Number) as [number, number];
  const start = month >= 7 ? year : year - 1;
  return `${start}/${String((start + 1) % 100).padStart(2, "0")}`;
}

const FIELDS = [
  ["liftDayVisitorTetri", "დღე, ვიზიტორი", "liftPassDayVisitorGel"],
  ["liftDayTetri", "დღე, რეზიდენტი", "liftPassDayGel"],
  ["liftWeekTetri", "7 დღე, ვიზიტორი", "liftPassWeekGel"],
  ["rentalDayTetri", "ქირავნობა, დღე", "rentalSetDayGel"],
  ["instructorHourTetri", "ინსტრუქტორი, საათი", "instructorHourGel"],
] as const;

export default async function PricesAdmin({ searchParams }: { searchParams: Promise<Notice> }) {
  const notice = await searchParams;
  const prices = dbEnabled() ? ((await loadPrices()) ?? []) : null;
  const season = currentSeason();
  const archive = [...new Set((prices ?? []).map((p) => p.season))].filter((s) => s !== season);
  return (
    <Page
      title="აბონემენტის ფასები"
      intro="ფასები ლარში. შენახვისას საიტზე „შემოწმების თარიღად“ დღევანდელი დღე დაიწერება, ამიტომ ფასი ჯერ კურორტთან გადაამოწმეთ. უცნობი ფასი ცარიელი დატოვეთ."
    >
      <Flash {...notice} />
      {prices === null ? (
        <NoDatabase />
      ) : (
        [season, ...archive].map((s) => (
          <Panel key={s} title={`სეზონი ${s}`}>
            <div className="space-y-4">
              {resorts.map((r) => {
                const price = prices.find((p) => p.resort === r.slug && p.season === s);
                if (!price && s !== season) return null;
                return <PriceForm key={r.slug} resort={r.slug} name={r.name.ka} season={s} price={price} />;
              })}
            </div>
          </Panel>
        ))
      )}
    </Page>
  );
}

function PriceForm({ resort, name, season, price }: { resort: string; name: string; season: string; price?: Price }) {
  return (
    <form action={savePrice} className="rounded-md border border-line p-4">
      <input type="hidden" name="resort" value={resort} />
      <input type="hidden" name="season" value={season} />
      <p className="font-medium">{name}</p>
      <p className="mb-3 text-small text-ink-muted">{price ? `ბოლოს შემოწმდა: ${price.asOf}` : "ფასი ჯერ არ არის"}</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {FIELDS.map(([field, label, key]) => (
          <TextInput key={field} label={label} name={field} type="number" min={0} step={1} defaultValue={price?.[key] ?? ""} />
        ))}
        <TextInput label="წყარო" name="source" defaultValue={price?.source ?? ""} maxLength={200} />
      </div>
      <Button type="submit" size="sm" className="mt-3">შემოწმებულია, შენახვა</Button>
    </form>
  );
}
