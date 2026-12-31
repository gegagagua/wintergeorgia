import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Price } from "@/components/ui/price";
import { LinkButton } from "@/components/ui/button";
import { findResort } from "@/content/resorts";
import { getPlaces } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbLd } from "@/lib/jsonld";
import { categoryName } from "@/lib/section-names";
import { PageHero } from "@/components/page-hero";
import { Slider } from "@/components/slider";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

const LABELS = {
  en: { hours: "Hours", phone: "Phone", notes: "Notes", from: "From", ask: "Ask for the price", partner: "Book on their website", transfer: "Book a transfer" },
  ru: { hours: "Часы работы", phone: "Телефон", notes: "Полезно знать", from: "От", ask: "Цена по запросу", partner: "Забронировать на сайте", transfer: "Заказать трансфер" },
  ka: { hours: "სამუშაო საათები", phone: "ტელეფონი", notes: "დეტალები", from: "ფასი იწყება", ask: "ფასი შეკითხვით", partner: "მათ საიტზე დაჯავშნა", transfer: "ტრანსფერის დაჯავშნა" },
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

  const t = await getTranslations("pages");
  const th = await getTranslations("home");
  const others = (await getPlaces()).filter((x) => x.resort === resort && x.slug !== p.slug);

  return (
    <>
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
      <PageHero
        view={r.slug}
        locale={l}
        size="detail"
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Things to do", path: "/things-to-do" },
          { name: r.name[l], path: `/things-to-do/${r.slug}` },
          { name: p.name[l] },
        ]}
        lead={categoryName(p.category, l)}
        title={p.name[l]}
      />
      <div className="site-container grid items-start gap-8 py-10 md:py-12 lg:grid-cols-[1fr_360px]">
        <div className="max-w-[680px]">
          <p className="text-[18px] leading-[1.65] text-ink">{p.description[l]}</p>
          <dl className="mt-8 grid gap-5 sm:grid-cols-2">
            {p.hours ? <div><dt className="text-small text-ink-muted">{label.hours}</dt><dd className="mt-0.5">{p.hours[l]}</dd></div> : null}
            {p.phone ? <div><dt className="text-small text-ink-muted">{label.phone}</dt><dd className="mt-0.5"><a href={`tel:${p.phone.replace(/\s+/g, "")}`} className="text-link">{p.phone}</a></dd></div> : null}
            {p.tags.length > 0 ? (
              <div>
                <dt className="text-small text-ink-muted">{label.notes}</dt>
                <dd className="mt-1 flex flex-wrap gap-2">
                  {p.tags.map((t) => (
                    <span key={t} className="rounded-pill border border-line bg-surface-raised px-2.5 py-0.5 text-small text-ink">{t}</span>
                  ))}
                </dd>
              </div>
            ) : null}
          </dl>
        </div>
        <aside className="rounded-lg border border-line bg-surface p-5 lg:sticky lg:top-[96px]">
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
            <LinkButton href="/transfers" variant={p.bookingUrl ? "outline" : "cta"} className="w-full justify-center">{label.transfer}: {r.name[l]}</LinkButton>
          </div>
        </aside>
      </div>
      {others.length > 0 ? (
        <section className="overflow-hidden border-t border-line bg-surface-raised py-12">
          <Slider title={t("morePlaces")} labels={{ prev: th("prev"), next: th("next") }}>
            {others.map((x) => (
              <li key={x.slug} className="w-[78vw] max-w-[340px]">
                <Link href={`/things-to-do/${resort}/${x.slug}` as never} data-tilt className="group flex h-full min-h-[200px] flex-col rounded-lg border border-line bg-surface p-5 transition-colors duration-150 hover:border-primary">
                  <span className="text-small text-ink-muted">{categoryName(x.category, l)}</span>
                  <span data-near className="mt-1 block font-serif text-[22px] font-semibold leading-[30px] group-hover:text-primary">{x.name[l]}</span>
                  <span className="mt-2 line-clamp-3 text-small text-ink-muted">{x.description[l]}</span>
                </Link>
              </li>
            ))}
          </Slider>
        </section>
      ) : null}
    </>
  );
}
