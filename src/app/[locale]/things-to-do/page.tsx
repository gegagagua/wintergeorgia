import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Card } from "@/components/ui/card";
import { resorts } from "@/content/resorts";
import { getPlaces } from "@/lib/content";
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

  return (
    <div className="site-container py-10 md:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbLd(l, [{ name: "Home", path: "/" }, { name: "Things to do", path: "/things-to-do" }])),
        }}
      />
      <Breadcrumb items={[{ name: "Home", path: "/" }, { name: "Things to do" }]} />
      <h1 className="mb-6 font-serif text-[32px] leading-[40px] md:text-[40px] md:leading-[48px]">{t("thingsTitle")}</h1>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {resorts.map((r) => {
          const count = places.filter((p) => p.resort === r.slug).length;
          return (
            <Link key={r.slug} href={`/things-to-do/${r.slug}` as never} className="group">
              <Card interactive className="h-full">
                <p className="text-small text-ink-muted">{regionName(r.region, l)}</p>
                <h2 className="mt-1 font-serif text-[20px] leading-[28px] group-hover:text-primary">{r.name[l]}</h2>
                <p className="mt-2 text-small text-ink-muted">{t("listings", { n: count })}</p>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
