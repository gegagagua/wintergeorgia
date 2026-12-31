import type { ReactNode } from "react";
import { Relief } from "@/components/relief";
import { Breadcrumb, type Crumb } from "@/components/ui/breadcrumb";
import type { ResortSlug } from "@/content/types";
import type { Locale } from "@/i18n/routing";
import { cx } from "@/lib/cx";

/** First screen of an inner page: the title over the live relief of one of the ranges. */
export function PageHero({
  view,
  locale,
  crumbs,
  title,
  lead,
  size = "index",
  children,
}: {
  view: ResortSlug;
  locale: Locale;
  crumbs: Crumb[];
  title: ReactNode;
  /** Small line above the title that says something about the page: a date, a category. */
  lead?: ReactNode;
  /** `detail` is for long headlines. */
  size?: "index" | "detail";
  children?: ReactNode;
}) {
  return (
    <section data-hero className="relative -mt-[102px] overflow-hidden bg-glacier pt-[102px] text-snow">
      {/* The scene keeps its own height: phones cut the sky, so long titles never run onto the
          snow; wide screens cut the foreground, so the menu stays on the sky. */}
      <div className="absolute inset-x-0 -bottom-[90px] h-[720px] md:bottom-auto md:top-0 md:h-[max(100%,800px)]">
        <Relief view={view} locale={locale} />
      </div>
      <div className="site-container relative pb-[270px] pt-6 md:flex md:min-h-[440px] md:flex-col md:pb-10 md:pt-8">
        <Breadcrumb tone="dark" items={crumbs} />
        <div className="md:my-auto">
          {lead ? <div className="mb-3 flex max-w-[620px] flex-wrap items-center gap-x-4 gap-y-2 text-small text-white/90">{lead}</div> : null}
          <h1
            className={cx(
              "text-balance font-serif text-[32px] leading-[40px] [&:lang(ka)]:text-[28px]",
              size === "index"
                ? "max-w-[600px] md:text-[52px] md:leading-[60px] md:[&:lang(ka)]:text-[42px] md:[&:lang(ka)]:leading-[56px]"
                : "max-w-[640px] md:text-[42px] md:leading-[52px] md:[&:lang(ka)]:text-[34px]",
            )}
          >
            {title}
          </h1>
          {children ? <div className="mt-5 max-w-[500px] text-white/90">{children}</div> : null}
        </div>
      </div>
    </section>
  );
}
