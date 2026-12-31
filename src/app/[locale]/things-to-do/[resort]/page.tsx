import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Price } from "@/components/ui/price";
import { LinkButton } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PlacesFilters } from "@/components/places-filters";
import { findResort, resorts } from "@/content/resorts";
import { getPlaces } from "@/lib/content";
import { categoryName } from "@/lib/section-names";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbLd } from "@/lib/jsonld";
import { PageHero } from "@/components/page-hero";
import { NextStep } from "@/components/next-step";
import type { Place } from "@/content/types";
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

  const groups = new Map<string, Place[]>();
  for (const p of list) groups.set(p.category, [...(groups.get(p.category) ?? []), p]);

  return (
    <>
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
      <PageHero
        view={r.slug}
        locale={l}
        crumbs={[{ name: "Home", path: "/" }, { name: "Things to do", path: "/things-to-do" }, { name: r.name[l] }]}
        title={t("thingsIn", { name: r.name[l] })}
      >
        <LinkButton href={`/resorts/${r.slug}`} variant="outline" tone="dark">{r.name[l]}</LinkButton>
      </PageHero>

      <div className="site-container py-10 md:py-12">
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
          [...groups].map(([kind, items]) => (
            <section key={kind} className="grid gap-x-8 gap-y-3 pt-6 lg:grid-cols-[260px_1fr]">
              <h2 className="self-start font-serif text-[24px] leading-[32px] lg:sticky lg:top-[96px]">{categoryName(items[0]!.category, l)}</h2>
              <ul className="border-t border-line">
                {items.map((p) => (
                  <li key={p.slug} className="border-b border-line">
                    <Link href={`/things-to-do/${r.slug}/${p.slug}` as never} className="group grid gap-x-6 gap-y-2 py-5 md:grid-cols-[1fr_180px]">
                      <span>
                        <span className="block font-serif text-[22px] font-semibold leading-[30px] group-hover:text-primary">{p.name[l]}</span>
                        <span className="mt-1 line-clamp-2 text-ink-muted">{p.description[l]}</span>
                      </span>
                      <span className="md:text-right">
                        {p.priceFromGel ? <Price gel={p.priceFromGel} from /> : <span className="text-small text-ink-muted">{t("askPrice")}</span>}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
      </div>
      <NextStep />
    </>
  );
}

function str(v: string | string[] | undefined): string | undefined {
  if (Array.isArray(v)) return v[0];
  return v;
}
