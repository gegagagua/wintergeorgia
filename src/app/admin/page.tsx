import { usd } from "@/lib/money";
import { dbEnabled } from "@/lib/db-enabled";
import { loadStats, STATS_DAYS } from "@/lib/admin-stats";
import { NoDatabase, Page, Panel } from "./ui";

export const dynamic = "force-dynamic";

export default async function AdminHome() {
  if (!dbEnabled()) {
    return (
      <Page title="სტატისტიკა">
        <NoDatabase />
      </Page>
    );
  }
  const s = await loadStats();
  const peak = Math.max(1, ...s.series.map((d) => d.views));
  const rate = s.visits > 0 ? `${((s.bookings / s.visits) * 100).toFixed(1)}%` : "ჯერ არ არის";
  return (
    <Page title="სტატისტიკა" intro={`ბოლო ${STATS_DAYS} დღე, თბილისის დროით. ბოტები და ადმინის გვერდები არ ითვლება.`}>
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Stat label="გვერდის ნახვა" value={s.views} />
        <Stat label="ვიზიტორი (დღეების ჯამი)" value={s.visits} />
        <Stat label="ახალი ჯავშანი" value={s.bookings} />
        <Stat label="დადასტურებული ჯავშნების თანხა" value={usd(s.cents / 100)} />
        <Stat label="წინ არსებული მგზავრობა" value={s.upcoming} />
        <Stat label="ჯავშანი ვიზიტორებზე" value={rate} />
      </dl>

      <Panel title="ნახვები დღეების მიხედვით">
        <div className="flex h-40 items-end gap-1" aria-hidden="true">
          {s.series.map((d) => (
            <div
              key={d.day}
              title={`${d.day}: ${d.views}`}
              className="min-h-px flex-1 rounded-t-sm bg-primary"
              style={{ height: `${(d.views / peak) * 100}%` }}
            />
          ))}
        </div>
        <div className="mt-2 flex justify-between text-small tabular text-ink-muted">
          <span>{s.series[0]?.day}</span>
          <span>{s.series.at(-1)?.day}</span>
        </div>
        <details className="mt-3 text-small">
          <summary className="min-h-11 cursor-pointer py-2 text-link">ციფრები ცხრილად</summary>
          <table className="w-full tabular">
            <thead>
              <tr className="text-left text-ink-muted">
                <th className="py-1 font-medium">დღე</th>
                <th className="py-1 text-right font-medium">ნახვა</th>
                <th className="py-1 text-right font-medium">ვიზიტორი</th>
              </tr>
            </thead>
            <tbody>
              {[...s.series].reverse().map((d) => (
                <tr key={d.day} className="border-t border-line">
                  <td className="py-1">{d.day}</td>
                  <td className="py-1 text-right">{d.views}</td>
                  <td className="py-1 text-right">{d.visitors}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Ranking title="პოპულარული გვერდები" rows={s.pages} />
        <Ranking title="საიდან მოდიან" rows={s.referrers} />
        <Ranking title="დაჯავშნილი როუტები" rows={s.routes} />
        <Ranking title="მოწყობილობა" rows={s.devices.map((d) => ({ ...d, key: d.key === "mobile" ? "ტელეფონი" : "კომპიუტერი" }))} />
      </div>
    </Page>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-line bg-surface p-5">
      <dt className="text-small text-ink-muted">{label}</dt>
      <dd className="mt-1 font-serif text-[28px] leading-[36px] tabular">{value}</dd>
    </div>
  );
}

function Ranking({ title, rows }: { title: string; rows: { key: string; count: number }[] }) {
  return (
    <Panel title={title}>
      {rows.length === 0 ? (
        <p className="text-small text-ink-muted">მონაცემი ჯერ არ არის.</p>
      ) : (
        <ul className="text-small">
          {rows.map((r) => (
            <li key={r.key} className="flex justify-between gap-4 border-t border-line py-2 first:border-t-0">
              <span className="break-all">{r.key}</span>
              <span className="tabular">{r.count}</span>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
