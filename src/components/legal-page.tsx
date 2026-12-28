import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { LinkButton } from "@/components/ui/button";
import { getContacts } from "@/lib/content";
import { legal } from "@/content/legal";
import type { Locale } from "@/i18n/routing";
import { breadcrumbLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/metadata";

type Slug = keyof typeof legal;

export function legalMetadata(slug: Slug, locale: Locale): Metadata {
  const page = legal[slug];
  return pageMetadata({ locale, path: `/${slug}`, title: page.title[locale], description: page.intro[locale] });
}

export async function LegalPage({ slug, locale }: { slug: Slug; locale: Locale }) {
  const page = legal[slug];
  const t = await getTranslations("conditions");
  const email = (await getContacts()).email;
  const sections = page.sections.filter((s) => email || !s.body[locale].includes("{email}"));
  const crumbs = [
    { name: "Home", path: "/" },
    { name: page.title[locale], path: `/${slug}` },
  ];
  return (
    <article className="site-container py-10 md:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd(locale, crumbs)) }}
      />
      <Breadcrumb items={[crumbs[0]!, { name: page.title[locale] }]} />
      <div className="max-w-[70ch]">
        <h1 className="font-serif text-[32px] leading-[40px] md:text-[40px] md:leading-[48px]">{page.title[locale]}</h1>
        <p className="mt-5 text-ink">{page.intro[locale]}</p>
        {sections.map((s) => (
          <section key={s.title.en} className="mt-8">
            <h2 className="font-serif text-[22px] leading-[30px]">{s.title[locale]}</h2>
            <p className="mt-2 text-ink">{s.body[locale].replace("{email}", email ?? "")}</p>
          </section>
        ))}
        <div className="mt-10">
          <LinkButton href="/transfers" variant="cta">{t("book")}</LinkButton>
        </div>
      </div>
    </article>
  );
}
