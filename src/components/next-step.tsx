import { getTranslations } from "next-intl/server";
import { Photo } from "@/components/photo";
import { LinkButton } from "@/components/ui/button";

/** Closing band of an inner page: the way to a booking. */
export async function NextStep({ href = "/transfers", route }: { href?: string; route?: string }) {
  const t = await getTranslations("pages");
  return (
    <section className="relative overflow-hidden bg-glacier text-snow">
      <div className="gw-pan-y absolute inset-0 opacity-55">
        <Photo src="/terrain/hatsvali-d.webp" alt="" fill quality={60} sizes="100vw" className="object-cover" />
      </div>
      <div className="site-container relative py-12 md:py-16">
        <h2 className="font-serif text-[28px] leading-[1.3] md:text-[36px]">{route ?? t("ctaTitle")}</h2>
        <p className="mt-3 max-w-[460px]">{t("ctaBody")}</p>
        <div className="mt-6">
          <LinkButton href={href as never} variant="cta" arrow>{t("ctaButton")}</LinkButton>
        </div>
      </div>
    </section>
  );
}
