import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { comparisons } from "@/content/comparisons";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbLd } from "@/lib/jsonld";
import { PageHero } from "@/components/page-hero";
import { NextStep } from "@/components/next-step";
import { Photo } from "@/components/photo";
import { TiltGrid } from "@/components/tilt-grid";
import { resortImages } from "@/lib/images";
import type { Locale } from "@/i18n/routing";

const PAGE = {
  en: {
    title: "Compare — pick the right Georgian resort for your trip",
    desc: "Side-by-side comparisons for Georgia's ski resorts: altitude, terrain, transfer time and the honest verdict by reader type.",
    label: "Compare",
  },
  ru: {
    title: "Сравнения — выбрать курорт Грузии под поездку",
    desc: "Сравнения курортов Грузии: высота, рельеф, время трансфера и честный вердикт по типу гостя.",
    label: "Сравнения",
  },
  ka: {
    title: "შედარებები — როგორ ავირჩიოთ ქართული კურორტი",
    desc: "საქართველოს კურორტების გვერდი-გვერდ შედარება: სიმაღლე, რელიეფი, ტრანსფერის დრო და პატიოსანი დასკვნა მკითხველის ტიპის მიხედვით.",
    label: "შედარებები",
  },
} as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const l = locale as Locale;
  const t = PAGE[l];
  return pageMetadata({ locale: l, path: "/compare", title: t.title, description: t.desc });
}

export default async function CompareIndex({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = locale as Locale;
  setRequestLocale(l);
  const t = PAGE[l];
  const tp = await getTranslations("pages");

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbLd(l, [{ name: "Home", path: "/" }, { name: t.label, path: "/compare" }])),
        }}
      />
      <PageHero view="goderdzi" locale={l} crumbs={[{ name: "Home", path: "/" }, { name: t.label }]} title={t.title} />
      <div className="site-container py-10 md:py-12">
      <TiltGrid className="gap-4 md:grid-cols-2">
          {comparisons.map((c) => {
            const pair = [...new Set(c.columns.flatMap((x) => (x.resort ? [x.resort] : [])))].slice(0, 2);
            return (
              <li key={c.slug}>
                <Link href={`/compare/${c.slug}` as never} data-tilt className="group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-surface transition-colors duration-150 hover:border-primary">
                  <span className="flex h-[220px] gap-1 bg-surface">
                      {(pair.length > 0 ? pair.map((slug) => resortImages[slug].src) : ["/terrain/hatsvali-d.webp"]).map((src) => (
                        <span key={src} className="gw-pan-y relative block flex-1 overflow-hidden bg-glacier">
                          <Photo src={src} alt="" fill quality={60} sizes="(max-width: 768px) 110vw, 760px" className="object-cover" />
                        </span>
                      ))}
                    </span>
                  <span className="block p-5">
                    <span className="block text-small text-ink-muted">{tp(c.topic === "resort-vs" ? "resortVs" : c.topic === "best-for" ? "bestFor" : "when")}</span>
                    <span className="mt-1 block font-serif text-[22px] font-semibold leading-[30px] group-hover:text-primary">{c.title[l]}</span>
                    <span className="mt-2 line-clamp-3 text-small text-ink-muted">{c.intro[l]}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </TiltGrid>
      </div>
      <NextStep />
    </>
  );
}
