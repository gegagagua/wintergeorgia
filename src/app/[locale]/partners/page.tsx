import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { PartnerApplicationForm } from "@/components/partner-application-form";
import { pageMetadata } from "@/lib/metadata";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale: locale as Locale, path: "/partners", title: "Partner with georgiawinter", description: "Drivers, hotels, rental shops and ski schools: earn commission, get listed, sell to your guests.", ogKicker: "Partners" });
}

export default async function Partners({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("pages");

  return (
    <div className="site-container py-10 md:py-14">
      <Breadcrumb items={[{ name: "Home", path: "/" }, { name: "Partners" }]} />
      <div className="grid gap-10 md:grid-cols-[1.3fr_1fr]">
        <div>
          <h1 className="font-serif text-[32px] leading-[40px] md:text-[40px] md:leading-[48px]">{t("partnersTitle")}</h1>
          <p className="mt-4 max-w-[60ch]">{t("partnersBody")}</p>
          {(["drivers", "hotels", "shops"] as const).map((k) => (
            <section key={k} className="mt-8 max-w-[60ch]">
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
  );
}
