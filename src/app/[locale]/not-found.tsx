import { getTranslations } from "next-intl/server";
import { LinkButton } from "@/components/ui/button";

export default async function LocaleNotFound() {
  const [t, tc] = await Promise.all([getTranslations("pages"), getTranslations("conditions")]);
  return (
    <div className="site-container py-16 text-center md:py-24">
      <h1 className="font-serif text-[32px] leading-[40px] md:text-[40px] md:leading-[48px]">{t("notFoundTitle")}</h1>
      <p className="mt-4 text-ink-muted">{t("notFoundBody")}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <LinkButton href="/transfers" variant="cta">{tc("book")}</LinkButton>
        <LinkButton href="/" variant="outline">{t("home")}</LinkButton>
        <LinkButton href="/road-status" variant="outline">{tc("road")}</LinkButton>
      </div>
    </div>
  );
}
