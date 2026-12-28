import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Price } from "@/components/ui/price";
import { LinkButton } from "@/components/ui/button";
import { findResort } from "@/content/resorts";
import { getPlaces } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbLd } from "@/lib/jsonld";
import { categoryName } from "@/lib/section-names";
import type { Locale } from "@/i18n/routing";

const LABELS = {
  en: { hours: "Hours", phone: "Phone", notes: "Notes", from: "From", ask: "Ask for the price", partner: "Book with the partner", transfer: "Book a transfer" },
  ru: { hours: "Часы работы", phone: "Телефон", notes: "Полезно знать", from: "От", ask: "Цена по запросу", partner: "Забронировать у партнёра", transfer: "Заказать трансфер" },
  ka: { hours: "სამუშაო საათები", phone: "ტელეფონი", notes: "დეტალები", from: "ფასი იწყება", ask: "ფასი შეკითხვით", partner: "პარტნიორთან დაჯავშნა", transfer: "ტრანსფერის დაჯავშნა" },
} as const;

export async function generateStaticParams() {
  return (await getPlaces()).map((p) => ({ resort: p.resort, slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; resort: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, resort, slug } = await params;
  const l = locale as Locale;
  const p = (await getPlaces()).find((x) => x.slug === slug && x.resort === resort);
  const r = findResort(resort);
  if (!p || !r) return {};
  return pageMetadata({
    locale: l,
    path: `/things-to-do/${resort}/${slug}`,
    title: `${p.name[l]} — ${r.name[l]}`,
    description: p.description[l].slice(0, 160),
    ogTitle: p.name[l],
  });
}

export default async function PlacePage({
  params,
}: {
  params: Promise<{ locale: string; resort: string; slug: string }>;
}) {
  const { locale, resort, slug } = await params;
  const l = locale as Locale;
  setRequestLocale(l);
  const p = (await getPlaces()).find((x) => x.slug === slug && x.resort === resort);
  const r = findResort(resort);
  if (!p || !r) notFound();
  const label = LABELS[l];

  return (
    <div className="site-container py-10 md:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbLd(l, [
            { name: "Home", path: "/" },
            { name: "Things to do", path: "/things-to-do" },
            { name: r.name[l], path: `/things-to-do/${r.slug}` },
            { name: p.name[l], path: `/things-to-do/${r.slug}/${p.slug}` },
          ])),
        }}
      />
      <Breadcrumb items={[
        { name: "Home", path: "/" },
        { name: "Things to do", path: "/things-to-do" },
        { name: r.name[l], path: `/things-to-do/${r.slug}` },
        { name: p.name[l] },
      ]} />
      <div className="grid gap-8 md:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="text-small text-ink-muted">{categoryName(p.category, l)}</p>
          <h1 className="mt-1 font-serif text-[40px] leading-[48px] md:text-[52px] md:leading-[60px]">{p.name[l]}</h1>
          <p className="mt-4 text-ink">{p.description[l]}</p>
          <dl className="mt-6 grid gap-3 text-small">
            {p.hours ? <div><dt className="text-ink-muted">{label.hours}</dt><dd className="mt-0.5">{p.hours[l]}</dd></div> : null}
            {p.phone ? <div><dt className="text-ink-muted">{label.phone}</dt><dd className="mt-0.5"><a href={`tel:${p.phone.replace(/\s+/g, "")}`} className="text-link">{p.phone}</a></dd></div> : null}
            {p.tags.length > 0 ? (
              <div>
                <dt className="text-ink-muted">{label.notes}</dt>
                <dd className="mt-1 flex flex-wrap gap-2">
                  {p.tags.map((t) => (
                    <span key={t} className="rounded-pill border border-line bg-surface-raised px-2.5 py-0.5 text-small text-ink">{t}</span>
                  ))}
                </dd>
              </div>
            ) : null}
          </dl>
        </div>
        <aside className="rounded-lg border border-line bg-surface-raised p-6">
          {p.priceFromGel ? (
            <>
              <p className="text-small text-ink-muted">{label.from}</p>
              <div className="mt-1"><Price gel={p.priceFromGel} size="lg" /></div>
            </>
          ) : (
            <p className="text-small text-ink-muted">{label.ask}</p>
          )}
          {p.bookingUrl ? (
            <a href={p.bookingUrl} target="_blank" rel="noopener nofollow" className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-sm bg-accent px-5 font-medium text-night transition-colors hover:bg-dawn-soft">
              {label.partner}
            </a>
          ) : null}
          <div className="mt-3">
            <LinkButton href="/transfers" variant="outline" className="w-full justify-center">{label.transfer}: {r.name[l]}</LinkButton>
          </div>
        </aside>
      </div>
    </div>
  );
}
