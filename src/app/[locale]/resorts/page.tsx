import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Card } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/button";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { SectionHeader } from "@/components/ui/section-header";
import { getResorts } from "@/lib/content";
import { getWeather } from "@/lib/weather";
import { ResortThumb } from "@/components/resort-thumb";
import { regionName } from "@/lib/section-names";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbLd } from "@/lib/jsonld";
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
    <div className="site-container py-10 md:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbLd(l, [{ name: "Home", path: "/" }, { name: label.crumb, path: "/resorts" }])),
        }}
      />
      <Breadcrumb items={[{ name: "Home", path: "/" }, { name: label.crumb }]} />
      <h1 className="font-serif text-[32px] leading-[40px] md:text-[40px] md:leading-[48px]">{label.title}</h1>
      <p className="mb-6 mt-3 max-w-2xl text-ink-muted">{t("resortsBody")}</p>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {resorts.map((r, i) => {
          const w = weather[i];
          return (
            <Link key={r.slug} href={`/resorts/${r.slug}` as never} className="group">
              <Card interactive className="h-full">
                <ResortThumb slug={r.slug} />
                <div className="mt-4 flex items-center gap-2 text-small text-ink-muted">
                  <span>{regionName(r.region, l)}</span>
                  {!r.isLiftResort ? (
                    <span className="rounded-pill border border-line px-2">
                      {t("backcountry")}
                    </span>
                  ) : null}
                </div>
                <h2 className="mt-1 font-serif text-[28px] leading-[36px] group-hover:text-primary">
                  {r.name[l]}
                </h2>
                <p className="mt-2 line-clamp-3 text-ink-muted">{r.description[l]}</p>
                <dl className="mt-4 grid grid-cols-3 gap-4 border-t border-line pt-4 text-small">
                  <div><dt className="text-ink-muted">{t("altitude")}</dt><dd className="mt-0.5 tabular">{t("metres", { min: r.altMinM, max: r.altMaxM })}</dd></div>
                  <div><dt className="text-ink-muted">{t("lifts")}</dt><dd className="mt-0.5 tabular">{r.liftsTotal}</dd></div>
                  <div><dt className="text-ink-muted">{t("today")}</dt><dd className="mt-0.5 tabular">{w ? `${w.tempC > 0 ? "+" : ""}${w.tempC}°C` : "—"}</dd></div>
                </dl>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="mt-10 rounded-lg border border-line bg-surface-raised p-6">
        <SectionHeader title={t("ctaTitle")} />
        <p className="text-ink-muted">{t("ctaBody")}</p>
        <div className="mt-4"><LinkButton href="/transfers" variant="cta">{t("ctaTitle")}</LinkButton></div>
      </div>
    </div>
  );
}
