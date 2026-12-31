import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { resorts } from "@/content/resorts";
import { getPlaces } from "@/lib/content";
import { regionName } from "@/lib/section-names";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbLd } from "@/lib/jsonld";
import { PageHero } from "@/components/page-hero";
import { NextStep } from "@/components/next-step";
import { ResortCard } from "@/components/resort-card";
import { TiltGrid } from "@/components/tilt-grid";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const l = locale as Locale;
  const t = {
    en: { title: "Things to do at every Georgian resort", desc: "Paragliding, quad bikes, tubing, spa, bars, rental shops and ski schools. Vetted partners for every ski area." },
    ru: { title: "Чем заняться на курортах Грузии", desc: "Парапланы, квадроциклы, тюбинг, спа, бары, прокаты и школы. Проверенные партнёры для каждой зоны." },
    ka: { title: "რის კეთება ღირს საქართველოს კურორტებზე", desc: "პარაპლანი, კვადრო, ტუბინგი, სპა, ბარები, ქირავნობა და სასწავლო სკოლები. შემოწმებული პარტნიორები ყველა ზონისთვის." },
  }[l];
  return pageMetadata({ locale: l, path: "/things-to-do", title: t.title, description: t.desc });
}

export default async function ThingsIndex({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = locale as Locale;
  setRequestLocale(l);
  const t = await getTranslations("pages");
  const places = await getPlaces();

  const counted = resorts
    .map((r) => ({ r, count: places.filter((p) => p.resort === r.slug).length }))
    .sort((a, b) => b.count - a.count);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbLd(l, [{ name: "Home", path: "/" }, { name: "Things to do", path: "/things-to-do" }])),
        }}
      />
      <PageHero view="goderdzi" locale={l} crumbs={[{ name: "Home", path: "/" }, { name: "Things to do" }]} title={t("thingsTitle")} />
      <div className="site-container py-10 md:py-12">
        <TiltGrid className="gap-x-4 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
          {counted.map(({ r, count }) => (
            <li key={r.slug}>
              <ResortCard slug={r.slug} href={`/things-to-do/${r.slug}`} name={r.name[l]} pan="y">
                <span className="mt-1 flex flex-wrap gap-x-4 text-small text-ink-muted">
                  <span className="tabular">{t("listings", { n: count })}</span>
                  <span>{regionName(r.region, l)}</span>
                </span>
              </ResortCard>
            </li>
          ))}
        </TiltGrid>
      </div>
      <NextStep />
    </>
  );
}
