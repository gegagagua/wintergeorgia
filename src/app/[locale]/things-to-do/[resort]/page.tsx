import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { SectionHeader } from "@/components/ui/section-header";
import { Card } from "@/components/ui/card";
import { Price } from "@/components/ui/price";
import { LinkButton } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PlacesFilters } from "@/components/places-filters";
import { findResort, resorts } from "@/content/resorts";
import { getPlaces } from "@/lib/content";
import { categoryName } from "@/lib/section-names";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbLd } from "@/lib/jsonld";
import type { Locale } from "@/i18n/routing";

const META = {
  en: { title: (n: string) => `Things to do in ${n}`, desc: (n: string) => `Restaurants, bars, ski rental, ski schools and activities in ${n}, with prices and phone numbers.`, none: "No places here yet", noneBody: "We add a place only after checking it. The resort page has the slopes, weather and road." },
  ru: { title: (n: string) => `Чем заняться: ${n}`, desc: (n: string) => `${n}: рестораны, бары, прокат, школы катания и развлечения с ценами и телефонами.`, none: "Пока ничего не добавлено", noneBody: "Мы добавляем место только после проверки. На странице курорта есть трассы, погода и дорога." },
  ka: { title: (n: string) => `${n}: რა გავაკეთოთ`, desc: (n: string) => `${n}: რესტორნები, ბარები, გაქირავება, სათხილამურო სკოლები და გართობა ფასებითა და ტელეფონებით.`, none: "აქ ადგილები ჯერ არ არის დამატებული", noneBody: "ადგილს მხოლოდ შემოწმების შემდეგ ვამატებთ. კურორტის გვერდზე ნახავთ ტრასებს, ამინდსა და გზას." },
} as const;

export function generateStaticParams() {
  return resorts.map((r) => ({ resort: r.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; resort: string }>;
}): Promise<Metadata> {
  const { locale, resort } = await params;
  const l = locale as Locale;
  const r = findResort(resort);
  if (!r) return {};
  return pageMetadata({
    locale: l,
    path: `/things-to-do/${resort}`,
    title: META[l].title(r.name[l]),
    description: META[l].desc(r.name[l]),
    ogTitle: META[l].title(r.name[l]),
    // Nothing to show a searcher until the first place is added.
    index: (await getPlaces()).some((p) => p.resort === r.slug),
  });
}

export default async function ThingsResort({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; resort: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale, resort } = await params;
  const l = locale as Locale;
  setRequestLocale(l);
  const r = findResort(resort);
  if (!r) notFound();

  const t = await getTranslations("pages");
  const sp = await searchParams;
  const category = str(sp.category) ?? "all";
  const q = str(sp.q) ?? "";
  const qLower = q.trim().toLowerCase();

  const all = (await getPlaces()).filter((p) => p.resort === r.slug);
  let list = all;
  if (category !== "all") list = list.filter((p) => p.category === category);
  if (qLower)
    list = list.filter((p) => {
      const hay = [p.name.en, p.name.ru, p.name.ka, p.phone, ...(p.tags ?? [])]
        .join(" ")
        .toLowerCase();
      return hay.includes(qLower);
    });

  return (
    <div className="site-container py-10 md:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbLd(l, [
            { name: "Home", path: "/" },
            { name: "Things to do", path: "/things-to-do" },
            { name: r.name[l], path: `/things-to-do/${r.slug}` },
          ])),
        }}
      />
      <Breadcrumb items={[
        { name: "Home", path: "/" },
        { name: "Things to do", path: "/things-to-do" },
        { name: r.name[l] },
      ]} />
      <SectionHeader as="h1" title={t("thingsIn", { name: r.name[l] })} action={<LinkButton href="/transfers" variant="cta" size="sm">{t("ctaTitle")}</LinkButton>} />

      {all.length > 0 ? <PlacesFilters category={category} q={q} /> : null}

      {all.length === 0 ? (
        <EmptyState
          title={META[l].none}
          description={META[l].noneBody}
          action={<LinkButton href={`/resorts/${r.slug}`} variant="outline" size="sm">{r.name[l]}</LinkButton>}
        />
      ) : list.length === 0 ? (
        <EmptyState title={t("noMatches")} description={t("noMatchesBody")} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => (
            <Link key={p.slug} href={`/things-to-do/${r.slug}/${p.slug}` as never} className="group">
              <Card interactive className="h-full">
                <p className="text-small text-ink-muted">{categoryName(p.category, l)}</p>
                <h3 className="mt-1 font-serif text-[20px] leading-[28px] group-hover:text-primary">{p.name[l]}</h3>
                <p className="mt-2 line-clamp-2 text-small text-ink-muted">{p.description[l]}</p>
                <div className="mt-4 flex items-end justify-between">
                  {p.priceFromGel ? <Price gel={p.priceFromGel} from /> : <span className="text-small text-ink-muted">{t("askPrice")}</span>}
                  <span className="text-small text-link">{t("details")}</span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function str(v: string | string[] | undefined): string | undefined {
  if (Array.isArray(v)) return v[0];
  return v;
}
