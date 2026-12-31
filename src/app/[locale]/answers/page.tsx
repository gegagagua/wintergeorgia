import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbLd } from "@/lib/jsonld";
import { getAnswers } from "@/lib/answers";
import { TOPIC_LABELS } from "@/lib/section-names";
import type { AnswerTopic } from "@/content/types";
import { PageHero } from "@/components/page-hero";
import { NextStep } from "@/components/next-step";
import type { Locale } from "@/i18n/routing";

const ORDER: AnswerTopic[] = ["getting-there", "conditions", "prices", "gear"];

const PAGE_TITLE: Record<Locale, { title: string; desc: string; label: string }> = {
  en: {
    title: "Answers to the questions people ask about skiing in Georgia",
    desc: "Short, honest answers to the top questions about getting to Georgia's ski resorts, winter conditions, prices and what to pack.",
    label: "Answers",
  },
  ru: {
    title: "Ответы на вопросы про горные лыжи в Грузии",
    desc: "Короткие честные ответы на главные вопросы о дороге, зимних условиях, ценах и подготовке к поездке на грузинские курорты.",
    label: "Ответы",
  },
  ka: {
    title: "პასუხები ყველაზე ხშირ კითხვებზე საქართველოში სრიალზე",
    desc: "მოკლე პატიოსანი პასუხები მთავარ კითხვებზე: როგორ ჩავიდეთ კურორტებამდე, ზამთრის პირობები, ფასები და აღჭურვილობა.",
    label: "პასუხები",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const l = locale as Locale;
  const t = PAGE_TITLE[l];
  return pageMetadata({ locale: l, path: "/answers", title: t.title, description: t.desc });
}

export default async function AnswersIndex({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = locale as Locale;
  setRequestLocale(l);
  const t = PAGE_TITLE[l];

  const answers = await getAnswers(l);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbLd(l, [{ name: "Home", path: "/" }, { name: t.label, path: "/answers" }])),
        }}
      />
      <PageHero view="bakuriani" locale={l} crumbs={[{ name: "Home", path: "/" }, { name: t.label }]} title={t.title} />
      <div className="site-container py-10 md:py-12">
      <div className="space-y-10">
        {ORDER.map((topic) => {
          const inTopic = answers.filter((a) => a.topic === topic);
          if (inTopic.length === 0) return null;
          return (
            <section key={topic} className="grid gap-x-8 gap-y-3 lg:grid-cols-[240px_1fr]">
              <h2 className="self-start font-serif text-[24px] leading-[32px] lg:sticky lg:top-[96px]">
                {TOPIC_LABELS[topic][l]}
              </h2>
              <ul className="border-t border-line md:grid md:grid-cols-2 md:gap-x-10">
          {inTopic.map((x) => (
            <li key={x.slug} className="border-b border-line">
              <Link href={`/answers/${x.slug}` as never} className="group block h-full py-5">
                <span className="block font-serif text-[20px] font-semibold leading-[28px] group-hover:text-primary">{x.title[l]}</span>
                <span className="mt-2 line-clamp-2 text-small text-ink-muted">{x.text}</span>
              </Link>
            </li>
          ))}
        </ul>
            </section>
          );
        })}
      </div>
      </div>
      <NextStep />
    </>
  );
}
