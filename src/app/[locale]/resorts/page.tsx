import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getResorts } from "@/lib/content";
import { getWeather } from "@/lib/weather";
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
    en: {
      title: "Ski resorts in Georgia",
      desc: "Six ski areas from Gudauri to Goderdzi. Deep resort profiles: terrain, altitude, prices, how to get there and honest recommendations.",
    },
    ru: {
      title: "Горнолыжные курорты Грузии",
      desc: "Шесть зон катания — от Гудаури до Годердзи. Глубокие обзоры: рельеф, высоты, цены, как добраться и честные рекомендации.",
    },
    ka: {
      title: "საქართველოს სათხილამურო კურორტები",
      desc: "ექვსი კურორტი გუდაურიდან გოდერძამდე. სრული პროფილები: რელიეფი, სიმაღლე, ფასები, როგორ მიხვიდე და გულახდილი რჩევები.",
    },
  }[l];
  return pageMetadata({ locale: l, path: "/resorts", title: t.title, description: t.desc });
}

export default async function ResortsIndex({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = locale as Locale;
  setRequestLocale(l);
  const label = {
    en: { crumb: "Resorts", title: "Six ski areas, one country" },
    ru: { crumb: "Курорты", title: "Шесть зон катания, одна страна" },
    ka: { crumb: "კურორტები", title: "ექვსი კურორტი, ერთი ქვეყანა" },
  }[l];

  const t = await getTranslations("pages");
  const resorts = await getResorts();
  const weather = await Promise.all(resorts.map((r) => getWeather(r)));

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbLd(l, [{ name: "Home", path: "/" }, { name: label.crumb, path: "/resorts" }])),
        }}
      />
      <PageHero view="hatsvali" locale={l} crumbs={[{ name: "Home", path: "/" }, { name: label.crumb }]} title={label.title}>
        <p>{t("resortsBody")}</p>
      </PageHero>
      <div className="site-container py-10 md:py-12">

      <TiltGrid className="gap-x-4 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
          {resorts.map((r, i) => {
            const w = weather[i];
            return (
              <li key={r.slug}>
                <ResortCard slug={r.slug} href={`/resorts/${r.slug}`} name={r.name[l]} pan="y">
                  <span className="mt-1 block text-small text-ink-muted">
                    {regionName(r.region, l)}{r.isLiftResort ? "" : `, ${t("backcountry")}`}
                  </span>
                  <span className="mt-3 line-clamp-3 text-small">{r.description[l]}</span>
                  <span className="tabular mt-4 flex flex-wrap justify-between gap-x-4 gap-y-1 border-t border-line pt-3 text-small">
                    <span>{t("metres", { min: r.altMinM, max: r.altMaxM })}</span>
                    {r.liftsTotal > 0 ? <span>{t("lifts")}: {r.liftsTotal}</span> : null}
                    {w ? <span>{t("today")}: {w.tempC > 0 ? "+" : ""}{w.tempC}°C</span> : null}
                  </span>
                </ResortCard>
              </li>
            );
          })}
        </TiltGrid>
      </div>
      <NextStep />
    </>
  );
}
