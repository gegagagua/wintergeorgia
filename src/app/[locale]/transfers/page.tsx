import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AlertBanner } from "@/components/ui/alert-banner";
import { PageHero } from "@/components/page-hero";
import { RouteBoard } from "@/components/route-board";
import { getRoutes } from "@/lib/catalog";
import { getRoads } from "@/lib/conditions";
import { RESTRICTION_KEY } from "@/lib/restrictions";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbLd } from "@/lib/jsonld";
import { groupedRoutes, routeRegionLabel } from "@/lib/route-grouping";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const l = locale as Locale;
  const t = await getTranslations({ locale: l, namespace: "route" });
  const n = (await getRoutes()).length;
  return pageMetadata({ locale: l, path: "/transfers", title: t("allTitle"), description: t("allBody", { n }) });
}

export default async function TransfersIndex({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = locale as Locale;
  setRequestLocale(l);
  const routes = await getRoutes();
  const [tc, ts, tr] = await Promise.all([getTranslations("conditions"), getTranslations("status"), getTranslations("route")]);
  const warnings = (await getRoads()).flatMap(({ slug, name, report }) =>
    report && (report.status !== "open" || report.restriction !== "none") ? [{ slug, name, report }] : [],
  );

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbLd(l, [{ name: "Home", path: "/" }, { name: "Transfers", path: "/transfers" }])),
        }}
      />

      <PageHero view="gudauri" locale={l} crumbs={[{ name: "Home", path: "/" }, { name: "Transfers" }]} title={tr("allTitle")}>
        <p>{tr("allBody", { n: routes.length })}</p>
      </PageHero>

      {warnings.length > 0 ? (
        <section className="site-container space-y-3 pt-12">
          {warnings.map(({ slug, name, report }) => (
            <AlertBanner key={slug} tone="warning" title={`${name[l]}: ${ts(report.status)}`}>
              {tc(RESTRICTION_KEY[report.restriction])}
            </AlertBanner>
          ))}
        </section>
      ) : null}

      <section className="site-container py-12">
        <div className="space-y-10">
          {groupedRoutes(routes).map((group) => (
            <div key={group.id}>
              <h2 className="mb-4 font-serif text-[22px] leading-[28px]">
                {routeRegionLabel(group.id, l)}
              </h2>
              <RouteBoard routes={group.routes} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
