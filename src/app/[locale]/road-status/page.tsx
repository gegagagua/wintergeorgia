import type { Metadata } from "next";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { LinkButton } from "@/components/ui/button";
import { StatusPill } from "@/components/ui/status-pill";
import { getRoads } from "@/lib/conditions";
import { breadcrumbLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/metadata";
import { RESTRICTION_KEY } from "@/lib/restrictions";
import { localePath } from "@/lib/site";
import type { Locale } from "@/i18n/routing";

export const revalidate = 900;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const l = (await params).locale as Locale;
  const t = await getTranslations({ locale: l, namespace: "conditions" });
  return pageMetadata({ locale: l, path: "/road-status", title: t("roadTitle"), description: t("roadDesc"), ogKicker: t("road") });
}

export default async function RoadStatusPage({ params }: Props) {
  const l = (await params).locale as Locale;
  setRequestLocale(l);
  const [t, ts, fmt, roads] = await Promise.all([
    getTranslations("conditions"),
    getTranslations("status"),
    getFormatter(),
    getRoads(),
  ]);
  return (
    <div className="site-container py-10 md:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbLd(l, [{ name: t("home"), path: "/" }, { name: t("road"), path: "/road-status" }])),
        }}
      />
      <Breadcrumb items={[{ name: t("home"), path: "/" }, { name: t("road") }]} />
      <h1 className="max-w-3xl font-serif text-[32px] leading-[40px] md:text-[40px] md:leading-[48px]">{t("roadTitle")}</h1>
      <p className="mt-4 max-w-2xl text-ink-muted">{t("roadIntro")}</p>
      <ul className="mt-8 grid gap-4 md:grid-cols-2">
        {roads.map((r) => (
          <li key={r.slug} className="rounded-lg border border-line bg-surface p-6">
            <h2 className="font-serif text-[22px] leading-[30px]">{r.name[l]}</h2>
            {r.report ? (
              <>
                <div className="mt-3"><StatusPill status={r.report.status} label={ts(r.report.status)} /></div>
                <p className="mt-3">{t(RESTRICTION_KEY[r.report.restriction])}</p>
                <p className="mt-1 text-small text-ink-muted">
                  {t("reported", {
                    when: fmt.dateTime(new Date(r.report.at), { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Tbilisi" }),
                  })}
                </p>
              </>
            ) : (
              <p className="mt-3 text-ink-muted">{t("roadEmpty")}</p>
            )}
          </li>
        ))}
      </ul>
      <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-lg border border-line bg-surface-raised p-6 sm:flex-row sm:items-center">
        <p>{t("bookNote")}</p>
        <LinkButton href={localePath(l, "/transfers")} variant="cta">{t("book")}</LinkButton>
      </div>
    </div>
  );
}
