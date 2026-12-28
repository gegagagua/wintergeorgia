import type { Metadata } from "next";
import { routing, type Locale } from "@/i18n/routing";
import { pagePhoto } from "./images";
import { localePath, siteUrl } from "./site";

/**
 * Social / verification configuration pulled from env. Each is optional; the
 * helper simply omits the field if the env var is unset so Vercel can
 * provision them without a code change.
 */
export const OG_LOCALE: Record<Locale, string> = { en: "en_US", ru: "ru_RU", ka: "ka_GE" };

/** Cut at a word, so a description never ends halfway through one. */
export function clip(text: string, max = 160): string {
  if (text.length <= max) return text;
  const head = text.slice(0, max - 1);
  return `${head.slice(0, head.lastIndexOf(" ")).replace(/[\s,.;:—–-]+$/, "")}…`;
}

/** Search results cut titles near 60 characters: a long one goes without the site name. */
function pageTitle(title: string): Metadata["title"] {
  const suffix = " — georgiawinter";
  return title.endsWith(suffix) || title.length + suffix.length > 62 ? { absolute: title } : title;
}

const TWITTER_SITE = process.env.GW_TWITTER_SITE ?? undefined; // e.g. "@georgiawinter"
const TWITTER_CREATOR = process.env.GW_TWITTER_CREATOR ?? undefined;
const FB_PUBLISHER = process.env.GW_FACEBOOK_PUBLISHER ?? undefined; // facebook page URL

/**
 * Build a Metadata object with locale-aware canonical + hreflang alternates.
 * Every public page should go through this helper.
 *
 * Backwards-compatible with the previous signature. New knobs:
 *  - keywords: emits <meta name="keywords">
 *  - ogImage: a photo to use instead of the one picked from the path
 *  - publishedTime / modifiedTime / author / section: emits `openGraph.type: article`
 *  - noindex: alias for `index: false` (we keep `index` for backwards compat)
 */
export function pageMetadata({
  locale,
  path,
  title,
  description: fullDescription,
  ogTitle,
  ogImage,
  index = true,
  noindex,
  keywords,
  publishedTime,
  modifiedTime,
  author,
  section,
  tags,
}: {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  ogTitle?: string;
  /** A 1200x800 photo; without it the page gets the photo of its route or resort. */
  ogImage?: string;
  index?: boolean;
  /** Alias for `index: false`. If both set, `noindex` wins. */
  noindex?: boolean;
  /** Comma-combined keywords for `<meta name="keywords">`. Low SEO weight on
   *  Google but still used by Yandex and some aggregators — cheap to emit. */
  keywords?: string[];
  /** ISO date — when set, OG type becomes `article`. */
  publishedTime?: string;
  modifiedTime?: string;
  author?: string;
  section?: string;
  tags?: string[];
}): Metadata {
  const description = clip(fullDescription);
  const canonical = localePath(locale, path);
  const languages = Object.fromEntries(
    routing.locales.map((l) => [l, localePath(l as Locale, path)]),
  ) as Record<string, string>;
  languages["x-default"] = localePath(routing.defaultLocale, path);

  const image = { url: ogImage ?? pagePhoto(path), width: 1200, height: 800 };

  const shouldIndex = noindex === true ? false : index;

  const isArticle = Boolean(publishedTime);

  const ogBase = {
    title: ogTitle ?? title,
    description,
    url: canonical,
    siteName: "georgiawinter",
    locale: OG_LOCALE[locale],
    alternateLocale: routing.locales.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
    images: [image],
  };

  const openGraph: Metadata["openGraph"] = isArticle
    ? {
        ...ogBase,
        type: "article",
        publishedTime,
        modifiedTime: modifiedTime ?? publishedTime,
        ...(author ? { authors: [author] } : {}),
        ...(section ? { section } : {}),
        ...(tags && tags.length ? { tags } : {}),
      }
    : {
        ...ogBase,
        type: "website",
      };

  const twitter: Metadata["twitter"] = {
    card: "summary_large_image",
    title: ogTitle ?? title,
    description,
    images: [image],
    ...(TWITTER_SITE ? { site: TWITTER_SITE } : {}),
    ...(TWITTER_CREATOR ? { creator: TWITTER_CREATOR } : {}),
  };

  // Facebook `article:publisher` lives in `other` since Next's typed
  // Metadata.openGraph.article doesn't expose it directly.
  const other: Record<string, string | string[]> = {};
  if (FB_PUBLISHER && isArticle) {
    other["article:publisher"] = FB_PUBLISHER;
  }

  return {
    metadataBase: new URL(siteUrl()),
    title: pageTitle(title),
    description,
    ...(keywords && keywords.length ? { keywords } : {}),
    alternates: { canonical, languages, types: { "application/rss+xml": `/feed/${locale}.xml` } },
    // Large previews are what Google Discover and AI answers need to show our photos and text.
    robots: shouldIndex
      ? { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 }
      : { index: false, follow: true },
    openGraph,
    twitter,
    ...(Object.keys(other).length ? { other } : {}),
  };
}
