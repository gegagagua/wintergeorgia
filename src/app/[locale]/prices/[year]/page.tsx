import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale, getFormatter, getTranslations } from "next-intl/server";
import { Table, THead, TR, TH, TD } from "@/components/ui/table";
import { LinkButton } from "@/components/ui/button";
import { getPrices } from "@/lib/content";
import { findResort } from "@/content/resorts";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbLd } from "@/lib/jsonld";
import { PageHero } from "@/components/page-hero";
import { NextStep } from "@/components/next-step";
import type { Locale } from "@/i18n/routing";

export async function generateStaticParams() {
  return [...new Set((await getPrices()).map((p) => p.season))].map((s) => ({ year: s.replace("/", "-") }));
}

function seasonFromParam(year: string) {
  return year.replace("-", "/");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; year: string }>;
}): Promise<Metadata> {
  const { locale, year } = await params;
  const l = locale as Locale;
  const season = seasonFromParam(year);
  return pageMetadata({
    locale: l,
    path: `/prices/${year}`,
    title: `Price archive — Georgian ski resorts ${season}`,
    description: `Lift pass, rental and instructor prices for Georgian ski resorts in the ${season} season.`,
    index: false, // archive pages do not need to compete with the live page
  });
}

export default async function PriceArchive({
  params,
}: {
  params: Promise<{ locale: string; year: string }>;
}) {
  const { locale, year } = await params;
  const l = locale as Locale;
  setRequestLocale(l);
  const [fmt, t] = await Promise.all([getFormatter(), getTranslations("pages")]);

  const season = seasonFromParam(year);
  const rows = (await getPrices()).filter((p) => p.season === season);
  const gel = (n: number | undefined) => (n ? `${n} ₾` : "—");
  if (rows.length === 0) notFound();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbLd(l, [
              { name: "Home", path: "/" },
              { name: "Prices", path: "/prices" },
              { name: season, path: `/prices/${year}` },
            ]),
          ),
        }}
      />
      <PageHero view="tetnuldi" locale={l} crumbs={[ { name: "Home", path: "/" }, { name: "Prices", path: "/prices" }, { name: season }, ]} title={t("archiveTitle", { season })} />
      <div className="site-container py-10 md:py-12">
      <Table>
        <THead>
          <TR>
            <TH>Resort</TH>
            <TH align="right">Day</TH>
            <TH align="right">Week</TH>
            <TH align="right">Rental</TH>
            <TH align="right">Instructor</TH>
            <TH align="right">as of</TH>
          </TR>
        </THead>
        <tbody>
          {rows.map((p) => {
            const r = findResort(p.resort);
            if (!r) return null;
            return (
              <TR key={p.resort}>
                <TD>{r.name[l]}</TD>
                <TD align="right">{gel(p.liftPassDayGel)}</TD>
                <TD align="right">{gel(p.liftPassWeekGel)}</TD>
                <TD align="right">{gel(p.rentalSetDayGel)}</TD>
                <TD align="right">{gel(p.instructorHourGel)}</TD>
                <TD align="right" className="tabular text-small text-ink-muted">
                  {fmt.dateTime(new Date(p.asOf), { month: "short", day: "numeric", year: "numeric" })}
                </TD>
              </TR>
            );
          })}
        </tbody>
      </Table>

      <div className="mt-8">
        <LinkButton href="/prices" variant="outline" size="sm">
          {t("archiveCurrent")}
        </LinkButton>
      </div>
      </div>
      <NextStep />
    </>
  );
}
