import type { Metadata } from "next";
import { Photo } from "@/components/photo";
import { setRequestLocale, getFormatter } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { StatusPill } from "@/components/ui/status-pill";
import { getArticles } from "@/lib/news";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbLd } from "@/lib/jsonld";
import { PageHero } from "@/components/page-hero";
import { NextStep } from "@/components/next-step";
import { TiltGrid } from "@/components/tilt-grid";
import { distinctCovers } from "@/lib/images";
import type { Locale } from "@/i18n/routing";

const metaDesc = {
  en: "Season news, price updates, road alerts and long-form guides for Georgia's ski season.",
  ru: "Новости сезона, изменения цен, дорожные оповещения и подробные гиды по горнолыжному сезону Грузии.",
  ka: "სეზონის სიახლეები, ფასების ცვლილებები, გზების გაფრთხილებები და გრძელი გზამკვლევები საქართველოს სათხილამურო სეზონისთვის.",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const l = locale as Locale;
  const t = {
    en: { title: "News — season updates, alerts and guides", desc: metaDesc.en },
    ru: { title: "Новости — сезонные обновления, оповещения, гиды", desc: metaDesc.ru },
    ka: { title: "სიახლეები — სეზონის ახალი ამბები, გაფრთხილებები, გზამკვლევები", desc: metaDesc.ka },
  }[l];
  return pageMetadata({ locale: l, path: "/journal", title: t.title, description: t.desc });
}

export default async function JournalIndex({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams?: Promise<{ category?: string }>;
}) {
  const { locale } = await params;
  const l = locale as Locale;
  setRequestLocale(l);
  const fmt = await getFormatter();
  const resolved = (await (searchParams ?? Promise.resolve({}))) as { category?: string };
  const q = resolved.category;

  const label = { en: "News", ru: "Новости", ka: "სიახლეები" }[l];
  const allLabel = { en: "All", ru: "Все", ka: "ყველა" }[l];
  const homeLabel = { en: "Home", ru: "Главная", ka: "მთავარი" }[l];
  const draftLabel = { en: "Draft", ru: "Черновик", ka: "მონახაზი" }[l];
  const alertLabel = { en: "Alert", ru: "Оповещение", ka: "გაფრთხილება" }[l];
  // News keeps news and guides. Q&A pages live under /answers.
  const nonQa = (await getArticles()).filter((a) => a.template !== "qa");
  const categoryLabels: Record<string, { en: string; ru: string; ka: string }> = {
    news: { en: "News", ru: "Новости", ka: "ახალი ამბები" },
    price: { en: "Prices", ru: "Цены", ka: "ფასები" },
    alert: { en: "Alerts", ru: "Оповещения", ka: "გაფრთხილებები" },
    infrastructure: { en: "Infrastructure", ru: "Инфраструктура", ka: "ინფრასტრუქტურა" },
    event: { en: "Events", ru: "События", ka: "ღონისძიებები" },
    guide: { en: "Guides", ru: "Гиды", ka: "გზამკვლევები" },
  };
  const activeCategory = typeof q === "string" ? q : "";
  const categories = Array.from(new Set(nonQa.map((a) => a.category)));
  const sorted = nonQa
    .filter((a) => (activeCategory ? a.category === activeCategory : true))
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  const covers = distinctCovers(sorted);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd(l, [{ name: homeLabel, path: "/" }, { name: label, path: "/journal" }])) }}
      />
      <PageHero view="hatsvali" locale={l} crumbs={[{ name: homeLabel, path: "/" }, { name: label }]} title={label}>
        <p>{metaDesc[l]}</p>
      </PageHero>

      <div className="site-container py-10 md:py-12">
        <nav aria-label={label} className="scrollbar-none -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
          {["", ...categories].map((c) => (
            <Link
              key={c}
              href={(c ? `/journal?category=${encodeURIComponent(c)}` : "/journal") as never}
              aria-current={activeCategory === c ? "page" : undefined}
              className={`inline-flex h-[44px] flex-none items-center rounded-pill border px-4 text-small transition-colors duration-150 ${activeCategory === c ? "border-ink bg-ink text-bg" : "border-line bg-surface text-ink hover:border-primary"}`}
            >
              {c ? (categoryLabels[c]?.[l] ?? c) : allLabel}
            </Link>
          ))}
        </nav>

        <TiltGrid className="gap-4 md:grid-cols-2 lg:grid-cols-3">
          {sorted.map((a, i) => {
            const lead = i === 0;
            return (
              <li key={a.slug} className={lead ? "md:col-span-2 lg:col-span-3" : undefined}>
                <Link
                  href={`/journal/${a.slug}` as never}
                  data-tilt
                  className={`group grid h-full overflow-hidden rounded-lg border border-line bg-surface transition-colors duration-150 hover:border-primary ${lead ? "md:grid-cols-[1.4fr_1fr]" : "grid-rows-[auto_1fr]"}`}
                >
                  <span className={`gw-pan-y relative block overflow-hidden bg-glacier ${lead ? "h-[240px] md:h-auto md:min-h-[400px]" : "h-[220px]"}`}>
                    <Photo src={covers[i]!} alt="" fill quality={60} sizes={lead ? "(max-width: 768px) 110vw, 860px" : "(max-width: 768px) 110vw, 480px"} className="object-cover" />
                  </span>
                  <span className={`flex flex-col p-5 ${lead ? "md:justify-center md:p-7" : ""}`}>
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-small text-ink-muted">
                      <span className="text-link">{categoryLabels[a.category]?.[l] ?? a.category}</span>
                      <span className="tabular">{fmt.dateTime(new Date(a.publishedAt), { day: "numeric", month: "long" })}</span>
                      {a.isAlert ? <StatusPill status="closed" label={alertLabel} /> : null}
                      {a.draft ? <span className="rounded-pill border border-line px-2">{draftLabel}</span> : null}
                    </span>
                    <span role="heading" aria-level={2} className={`mt-2 block font-serif font-semibold group-hover:text-primary ${lead ? "text-[24px] leading-[32px] md:text-[32px] md:leading-[42px]" : "text-[20px] leading-[28px]"}`}>
                      {a.title[l]}
                    </span>
                    <span className="mt-2 line-clamp-3 text-small text-ink-muted">{a.excerpt[l]}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </TiltGrid>
      </div>
      <NextStep />
    </>
  );
}
