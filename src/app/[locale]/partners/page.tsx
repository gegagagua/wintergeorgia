import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PartnerApplicationForm } from "@/components/partner-application-form";
import { pageMetadata } from "@/lib/metadata";
import { PageHero } from "@/components/page-hero";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages" });
  return pageMetadata({ locale: locale as Locale, path: "/partners", title: t("partnersTitle"), description: `${t("partnersBody")} ${t("hotelsBody")}` });
}

export default async function Partners({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("pages");

  return (
    <>
      <PageHero view="bakuriani" locale={locale as Locale} crumbs={[{ name: "Home", path: "/" }, { name: "Partners" }]} title={t("partnersTitle")}>
        <p>{t("partnersBody")}</p>
      </PageHero>
      <div className="site-container py-10 md:py-12">
      <div className="grid gap-10 md:grid-cols-[1.3fr_1fr]">
        <div>

          {(["drivers", "hotels", "shops"] as const).map((k) => (
            <section key={k} className="mb-8 max-w-[60ch]">
              <h2 className="font-serif text-[22px] leading-[30px]">{t(k)}</h2>
              <p className="mt-2">{t(`${k}Body`)}</p>
            </section>
          ))}
        </div>
        <div className="rounded-lg border border-line bg-surface-raised p-6">
          <h2 className="font-serif text-[20px] leading-[28px]">{t("apply")}</h2>
          <p className="mt-2 text-small text-ink-muted">{t("applyBody")}</p>
          <div className="mt-4"><PartnerApplicationForm /></div>
        </div>
      </div>
      </div>
    </>
  );
}
