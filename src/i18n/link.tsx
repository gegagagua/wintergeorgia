import { useLocale } from "next-intl";
import type { ComponentProps } from "react";
import { localePath, type Href } from "./path";

/**
 * A plain anchor with the language prefix. It ships no code of its own:
 * `components/soft-navigation.tsx` handles clicks for the whole page.
 */
export function Link({ href, ...rest }: Omit<ComponentProps<"a">, "href"> & { href: Href }) {
  return <a href={localePath(href, useLocale())} {...rest} />;
}
