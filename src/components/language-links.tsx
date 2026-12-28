"use client";

import { getPathname, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

const names = { en: "English", ru: "Русский", ka: "ქართული" } as const;

/** Plain links to this page in every language, so visitors and search engines can follow them. */
export function LanguageLinks({ label }: { label: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label={label}>
      <ul className="flex gap-5">
        {routing.locales.map((l) => (
          <li key={l}>
            <a
              href={getPathname({ href: pathname, locale: l })}
              hrefLang={l}
              lang={l}
              className="inline-block py-1 text-white/75 hover:text-snow"
            >
              {names[l]}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
