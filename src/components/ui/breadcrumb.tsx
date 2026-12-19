import { Link } from "@/i18n/navigation";
import { ChevronRight } from "lucide-react";
import { getLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { sectionName } from "@/lib/section-names";

export type Crumb = { name: string; path?: string };

export async function Breadcrumb({ items, tone = "light" }: { items: Crumb[]; tone?: "light" | "dark" }) {
  const locale = (await getLocale()) as Locale;
  const dark = tone === "dark";
  return (
    <nav aria-label="Breadcrumb" className={`mb-4 text-small ${dark ? "text-white/75" : "text-ink-muted"}`}>
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((c, i) => {
          const isLast = i === items.length - 1;
          return (
            <li key={`${c.name}-${i}`} className="inline-flex items-center gap-1.5">
              {c.path && !isLast ? (
                <Link href={c.path as never} className={dark ? "hover:text-snow" : "hover:text-primary"}>
                  {sectionName(c, locale)}
                </Link>
              ) : (
                <span aria-current={isLast ? "page" : undefined} className={isLast ? (dark ? "text-snow" : "text-ink") : ""}>
                  {sectionName(c, locale)}
                </span>
              )}
              {!isLast ? (
                <ChevronRight className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
