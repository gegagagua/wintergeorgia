import type { Metadata } from "next";
import { setRequestLocale, getFormatter, getTranslations } from "next-intl/server";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { SectionHeader } from "@/components/ui/section-header";
import { Table, THead, TR, TH, TD } from "@/components/ui/table";
import { LinkButton } from "@/components/ui/button";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Link } from "@/i18n/navigation";
import { getPrices } from "@/lib/content";
import { findResort } from "@/content/resorts";
import { getRoutes } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbLd } from "@/lib/jsonld";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const l = locale as Locale;
  const CURRENT_SEASON = (await getPrices())[0]!.season;
  const t = {
    en: { title: `Prices ${CURRENT_SEASON} — lift, rental, instructor, transfer`, desc: `Lift pass, rental and instructor prices for ${CURRENT_SEASON} at Georgian ski resorts, each with the date it was last checked.` },
    ru: { title: `Цены ${CURRENT_SEASON} — подъёмник, прокат, инструктор, трансфер`, desc: `Цены сезона ${CURRENT_SEASON} на ски-пассы, прокат и инструкторов на курортах Грузии; у каждой указана дата последней проверки.` },
    ka: { title: `ფასები ${CURRENT_SEASON} — საბაგირო, ქირავნობა, ინსტრუქტორი, ტრანსფერი`, desc: `${CURRENT_SEASON} სეზონის ფასები საქართველოს კურორტებზე: აბონემენტი, ქირავნობა, ინსტრუქტორი. თითოეულს ბოლო შემოწმების თარიღი აქვს.` },
  }[l];
  return pageMetadata({ locale: l, path: "/prices", title: t.title, description: t.desc });
}

export default async function PricesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = locale as Locale;
  setRequestLocale(l);
  const routes = await getRoutes();
  // Newest season first.
  const prices = await getPrices();
  const CURRENT_SEASON = prices[0]!.season;
  const fmt = await getFormatter();
  const [t, tr] = await Promise.all([getTranslations("pages"), getTranslations("route")]);

  const label = {
    en: {
      crumb: "Prices",
      title: `Prices for the ${CURRENT_SEASON} season`,
      liftHead: "Lift passes and gear",
      transferHead: "Transfers from Tbilisi",
      day: "Day, residents",
      visitor: "Day, visitors",
      week: "7 days, visitors",
      rental: "Rental (day)",
      instructor: "Instructor (hr)",
      resort: "Resort",
      route: "Route",
      distance: "Distance",
      sedan: "Sedan",
      minivan: "Minivan",
      suv: "4x4",
      shared: "Shared seat",
      asOf: "as of",
      source: "Source",
      note: "Resorts can change prices at any time. The date shows how recent each row is.",
      archive: "Price archive",
      bookRow: "Book",
    },
    ru: {
      crumb: "Цены",
      title: `Цены на сезон ${CURRENT_SEASON}`,
      liftHead: "Подъёмники и снаряжение",
      transferHead: "Трансферы из Тбилиси",
      day: "День, жители Грузии",
      visitor: "День, гости",
      week: "7 дней, гости",
      rental: "Прокат (день)",
      instructor: "Инструктор (час)",
      resort: "Курорт",
      route: "Маршрут",
      distance: "Расстояние",
      sedan: "Седан",
      minivan: "Минивэн",
      suv: "4x4",
      shared: "Место",
      asOf: "на дату",
      source: "Источник",
      note: "Курорты могут изменить цены в любой момент. Дата показывает, на какой день верна каждая строка.",
      archive: "Архив цен",
      bookRow: "Заказать",
    },
    ka: {
      crumb: "ფასები",
      title: `ფასები ${CURRENT_SEASON} სეზონისთვის`,
      liftHead: "საბაგირო და აღჭურვილობა",
      transferHead: "ტრანსფერები თბილისიდან",
      day: "დღე, რეზიდენტი",
      visitor: "დღე, ვიზიტორი",
      week: "7 დღე, ვიზიტორი",
      rental: "ქირავნობა (დღე)",
      instructor: "ინსტრუქტორი (სთ)",
      resort: "კურორტი",
      route: "მარშრუტი",
      distance: "მანძილი",
      sedan: "სედანი",
      minivan: "მინივენი",
      suv: "4x4",
      shared: "ადგილი",
      asOf: "მდგომარეობით",
      source: "წყარო",
      note: "კურორტმა ფასი ნებისმიერ დროს შეიძლება შეცვალოს. თარიღი აჩვენებს, რომელი დღის მდგომარეობითაა თითოეული სტრიქონი.",
      archive: "ფასების არქივი",
      bookRow: "დაჯავშნა",
    },
  }[l];

  const current = prices.filter((p) => p.season === CURRENT_SEASON);
  const seasons = [...new Set(prices.map((p) => p.season))].filter((s) => s !== CURRENT_SEASON);
  const hasInstructor = current.some((p) => p.instructorHourGel);
  const gel = (n: number | undefined) => (n ? `${n} ₾` : "—");
  const tbilisiRoutes = routes.filter((r) => r.fromSlug === "tbilisi" || r.fromSlug === "tbilisi-airport");

  return (
    <div className="site-container py-10 md:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbLd(l, [
            { name: "Home", path: "/" },
            { name: label.crumb, path: "/prices" },
          ])),
        }}
      />
      <Breadcrumb items={[{ name: "Home", path: "/" }, { name: label.crumb }]} />
      <SectionHeader as="h1" title={label.title} />

      <AlertBanner tone="info" title={label.note} />

      <div className="mt-8">
        <h2 className="mb-4 font-serif text-[28px] leading-[36px]">{label.liftHead}</h2>
        <Table>
          <THead>
            <TR>
              <TH>{label.resort}</TH>
              <TH align="right">{label.visitor}</TH>
              <TH align="right">{label.day}</TH>
              <TH align="right">{label.week}</TH>
              <TH align="right">{label.rental}</TH>
              {hasInstructor ? <TH align="right">{label.instructor}</TH> : null}
              <TH align="right">{label.asOf}</TH>
            </TR>
          </THead>
          <tbody>
            {current.map((p) => {
              const r = findResort(p.resort);
              if (!r) return null;
              return (
                <TR key={p.resort}>
                  <TD>
                    <Link
                      href={`/resorts/${r.slug}` as never}
                      className="hover:text-primary"
                    >
                      {r.name[l]}
                    </Link>
                  </TD>
                  <TD align="right">{gel(p.liftPassDayVisitorGel)}</TD>
                  <TD align="right">{gel(p.liftPassDayGel)}</TD>
                  <TD align="right">{gel(p.liftPassWeekGel)}</TD>
                  <TD align="right">{gel(p.rentalSetDayGel)}</TD>
                  {hasInstructor ? <TD align="right">{gel(p.instructorHourGel)}</TD> : null}
                  <TD align="right" className="tabular text-small text-ink-muted">
                    {fmt.dateTime(new Date(p.asOf), { month: "short", day: "numeric", year: "numeric" })}
                  </TD>
                </TR>
              );
            })}
          </tbody>
        </Table>
      </div>

      <div className="mt-10">
        <h2 className="mb-4 font-serif text-[28px] leading-[36px]">{label.transferHead}</h2>
        <Table>
          <THead>
            <TR>
              <TH>{label.route}</TH>
              <TH align="right">{label.distance}</TH>
              <TH align="right">{label.shared}</TH>
              <TH align="right">{label.sedan}</TH>
              <TH align="right">{label.minivan}</TH>
              <TH align="right">{label.suv}</TH>
              <TH align="right">{label.bookRow}</TH>
            </TR>
          </THead>
          <tbody>
            {tbilisiRoutes.map((r) => (
              <TR key={r.slug}>
                <TD>{r.from[l]} → {r.to[l]}</TD>
                <TD align="right">{tr("distance", { km: r.distanceKm })}</TD>
                <TD align="right">{r.prices.shared ? `${r.prices.shared.priceGel} ₾` : "—"}</TD>
                <TD align="right">{r.prices.sedan ? `${r.prices.sedan.priceGel} ₾` : "—"}</TD>
                <TD align="right">{r.prices.minivan ? `${r.prices.minivan.priceGel} ₾` : "—"}</TD>
                <TD align="right">{r.prices.suv4x4 ? `${r.prices.suv4x4.priceGel} ₾` : "—"}</TD>
                <TD align="right">
                  <Link
                    href={`/transfers/${r.slug}` as never}
                    className="text-small text-link hover:underline"
                  >
                    {label.bookRow}
                  </Link>
                </TD>
              </TR>
            ))}
          </tbody>
        </Table>
      </div>

      {seasons.length > 0 ? (
        <div className="mt-10 rounded-lg border border-line bg-surface p-5">
          <p className="text-small text-ink-muted">{label.archive}</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {seasons.map((s) => (
              <li key={s}>
                <Link
                  href={`/prices/${s.replace("/", "-")}` as never}
                  className="rounded-pill border border-line bg-surface-raised px-3 py-1 text-small tabular hover:border-primary-hover"
                >
                  {s}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="mt-10 rounded-lg border border-line bg-surface-raised p-6">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h2 className="font-serif text-[20px] leading-[28px]">{t("ctaTitle")}</h2>
            <p className="mt-1 text-small text-ink-muted">{t("ctaBody")}</p>
          </div>
          <LinkButton href="/transfers" variant="cta">{t("ctaTitle")}</LinkButton>
        </div>
      </div>
    </div>
  );
}
