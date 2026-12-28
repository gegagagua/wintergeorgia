"use client";

import { useLocale } from "next-intl";
import { usePathname as useFullPathname, useRouter as useNextRouter } from "next/navigation";
import { useMemo } from "react";
import { localePath, stripLocale, type Href } from "./path";
import type { Locale } from "./routing";

/** Current path without the language prefix. */
export function usePathname(): string {
  return stripLocale(useFullPathname());
}

type Options = { locale?: Locale; scroll?: boolean };

/** Next's router, taking paths without the language prefix. */
export function useRouter() {
  const router = useNextRouter();
  const current = useLocale();
  return useMemo(() => {
    const go = (method: "push" | "replace") => (href: Href, { locale = current as Locale, ...options }: Options = {}) =>
      router[method](localePath(href, locale) as never, options);
    return { push: go("push"), replace: go("replace") };
  }, [router, current]);
}
