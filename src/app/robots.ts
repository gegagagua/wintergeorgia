import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

/**
 * Every crawler, search or AI, gets the same rules. /_next stays open: Google
 * needs the styles, scripts and images in it to render a page.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: ["/", "/api/og/"], disallow: ["/admin", "/api/"] },
    sitemap: ["sitemap.xml", "news-sitemap.xml"].map((f) => `${siteUrl().replace(/\/$/, "")}/${f}`),
  };
}
