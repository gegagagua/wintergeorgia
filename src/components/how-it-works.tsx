import { Photo } from "@/components/photo";
import { getTranslations } from "next-intl/server";
import { SectionHeader } from "@/components/ui/section-header";
import { stepImages } from "@/lib/images";

/**
 * Three steps as full-width panels that stack while scrolling.
 */
export async function HowItWorks() {
  const t = await getTranslations("howItWorks");

  const steps = [
    {
      n: "1",
      title: t("step1Title"),
      body: t("step1Body"),
      img: stepImages.route,
    },
    {
      n: "2",
      title: t("step2Title"),
      body: t("step2Body"),
      img: stepImages.vehicle,
    },
    {
      n: "3",
      title: t("step3Title"),
      body: t("step3Body"),
      img: stepImages.driver,
    },
  ];

  return (
    <section className="site-container py-12">
      <SectionHeader title={t("title")} />

      {/* Each step slides over the one before it. */}
      <ol className="gw-stack">
        {steps.map((s, i) => (
          <li key={s.n} className="sticky pb-4" style={{ top: `${118 + i * 14}px` }}>
            <article className="grid overflow-hidden rounded-lg border border-line bg-surface md:min-h-[400px] md:grid-cols-[1fr_1.25fr]">
              <div className="flex flex-col p-5 md:p-7">
                <span className="tabular font-serif text-[48px] font-semibold leading-[56px] text-link md:text-[72px] md:leading-[80px]">{s.n}</span>
                <h3 className="mt-3 font-serif text-[24px] leading-[32px] md:mt-auto md:text-[32px] md:leading-[40px]">{s.title}</h3>
                <p className="mt-3 max-w-[46ch] text-ink-muted">{s.body}</p>
              </div>
              <div className="gw-pan-y relative h-[220px] overflow-hidden bg-glacier md:h-auto">
                <Photo src={s.img.src} alt={s.img.alt} fill quality={60} sizes="(max-width: 768px) 100vw, 660px" className="object-cover" />
              </div>
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}
