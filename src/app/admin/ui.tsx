import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

const control =
  "w-full min-h-11 rounded-md border border-line bg-surface px-3 text-ink " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-hover";

export function TextInput({ label, className, ...rest }: ComponentProps<"input"> & { label: string }) {
  return (
    <label className={cn("block text-small", className)}>
      <span className="mb-1 block text-ink-muted">{label}</span>
      <input className={control} {...rest} />
    </label>
  );
}

export function SelectInput({ label, className, children, ...rest }: ComponentProps<"select"> & { label: string }) {
  return (
    <label className={cn("block text-small", className)}>
      <span className="mb-1 block text-ink-muted">{label}</span>
      <select className={control} {...rest}>
        {children}
      </select>
    </label>
  );
}

export function TextArea({ label, className, ...rest }: ComponentProps<"textarea"> & { label: string }) {
  return (
    <label className={cn("block text-small", className)}>
      <span className="mb-1 block text-ink-muted">{label}</span>
      <textarea className={cn(control, "py-2")} rows={3} {...rest} />
    </label>
  );
}

export function Check({ label, ...rest }: ComponentProps<"input"> & { label: string }) {
  return (
    <label className="inline-flex min-h-11 items-center gap-2 text-small">
      <input type="checkbox" className="h-5 w-5 accent-primary" {...rest} />
      {label}
    </label>
  );
}

export function Panel({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-line bg-surface p-5">
      {title ? <h2 className="mb-4 font-serif text-[20px] leading-[28px]">{title}</h2> : null}
      {children}
    </section>
  );
}

export function Page({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <div className="site-container space-y-6 py-10">
      <header>
        <h1 className="font-serif text-[28px] leading-[36px]">{title}</h1>
        {intro ? <p className="mt-2 max-w-2xl text-small text-ink-muted">{intro}</p> : null}
      </header>
      {children}
    </div>
  );
}

const ERRORS: Record<string, string> = {
  invalid: "შეამოწმეთ ველები: რომელიღაც მნიშვნელობა არასწორია.",
  plate: "ამ ნომრით მანქანა უკვე დამატებულია.",
  price: "ფასი და მგზავრების რაოდენობა ერთად უნდა იყოს შევსებული.",
  same: "საწყისი და საბოლოო პუნქტი ერთი და იგივეა.",
  exists: "ასეთი ჩანაწერი უკვე არსებობს.",
  video: "ეს ვიდეო YouTube-ზე ვერ მოიძებნა. შეამოწმეთ ბმული და ის, რომ ვიდეო საჯაროა.",
  key: "ANTHROPIC_API_KEY სერვერზე არ არის ან აღარ მუშაობს.",
  nothing: "აგენტმა ახალი, დადასტურებული ამბავი ვერ იპოვა. სცადეთ მოგვიანებით.",
  agent: "დრაფტი ვერ დაიწერა. სცადეთ თავიდან.",
  refund: "თანხა არ დაბრუნდა. Dodo-მ უარი თქვა: შეამოწმეთ, საკმარისია თუ არა ბალანსი და გადახდიდან 30 დღე ხომ არ გავიდა.",
  missing: "ჩანაწერი ვერ მოიძებნა.",
  booking: "ამ ნომრით ჯავშანი ვერ მოიძებნა.",
  dates: "დასრულების დრო დაწყებაზე გვიან უნდა იყოს.",
  lifts: "საბაგიროების სიაში რომელიღაც სტრიქონი არასწორია. ნიმუში: Sadzele | chair | 2400 | 10:00–17:00",
  faqs: "კითხვასა და პასუხს სამივე ენა სჭირდება.",
  highlights: "სამივე ენაზე სტრიქონების ერთი და იგივე რაოდენობაა საჭირო.",
};

export type Notice = { saved?: string; error?: string };

export function Flash({ saved, error }: Notice) {
  if (error) {
    return (
      <p role="alert" className="rounded-md border border-status-closed/40 bg-status-closed/10 px-4 py-3 text-small">
        {ERRORS[error] ?? "შენახვა ვერ მოხერხდა."}
      </p>
    );
  }
  if (!saved) return null;
  return (
    <p role="status" className="rounded-md border border-status-open/40 bg-status-open/10 px-4 py-3 text-small">
      შენახულია.
    </p>
  );
}

export function NoDatabase() {
  return (
    <Panel>
      <p className="text-small text-ink-muted">
        ბაზა არ არის მიერთებული (<code>DATABASE_URL</code>), ამიტომ ეს გვერდი ცარიელია.
      </p>
    </Panel>
  );
}

export const VEHICLE_CLASS: Record<string, string> = {
  shared: "საერთო ადგილი",
  sedan: "სედანი",
  minivan: "მინივენი",
  suv4x4: "4x4 ჯიპი",
};

export const BOOKING_STATUS: Record<string, string> = {
  pending: "მოლოდინში",
  paid: "გადახდილი",
  assigned: "მძღოლი დანიშნულია",
  completed: "დასრულებული",
  cancelled: "გაუქმებული",
  refunded: "თანხა დაბრუნებულია",
};

const LANGS = [["ka", "ქართული"], ["en", "ინგლისური"], ["ru", "რუსული"]] as const;

/** The same field in three languages, sent as name_ka, name_en and name_ru. */
export function Trilingual({
  label,
  name,
  value,
  rows,
  ...rest
}: {
  label: string;
  name: string;
  value?: { en?: string; ru?: string; ka?: string } | null;
  /** Set for long text. */
  rows?: number;
  maxLength?: number;
  required?: boolean;
}) {
  const Field = rows ? TextArea : TextInput;
  return (
    <fieldset className="grid gap-3 sm:grid-cols-3">
      <legend className="mb-1 text-small font-medium">{label}</legend>
      {LANGS.map(([l, language]) => (
        <Field key={l} label={language} name={`${name}_${l}`} defaultValue={value?.[l] ?? ""} {...(rows ? { rows } : {})} {...rest} />
      ))}
    </fieldset>
  );
}
