import { Photo } from "@/components/photo";
import { getTranslations } from "next-intl/server";
import { SectionHeader } from "@/components/ui/section-header";
import { stepImages } from "@/lib/images";

/**
 * Three-step flow with real photography and a subtle image zoom on hover.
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

      <div className="grid gap-4 md:grid-cols-3">
        {steps.map((s) => (
          <article
            key={s.n}
            className="relative flex flex-col overflow-hidden rounded-lg border border-line bg-surface"
          >
            <div className="relative h-56 overflow-hidden">
              <Photo
                src={s.img.src}
                alt={s.img.alt}
                fill
                quality={60}
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover"
              />
              <span className="absolute left-4 top-4 rounded-sm bg-night px-2 text-small tabular text-snow">
                {s.n}
              </span>
            </div>
            <div className="p-5">
              <h3 className="font-serif text-[22px] leading-[28px]">{s.title}</h3>
              <p className="mt-2 text-small text-ink-muted">{s.body}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
