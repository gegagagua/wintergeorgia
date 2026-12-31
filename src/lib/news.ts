import "server-only";
import { unstable_cache } from "next/cache";
import { articles } from "@/content/articles";
import type { Article, ResortSlug, ResortVideo } from "@/content/types";
import { dbEnabled } from "./db-enabled";

export const NEWS_TAG = "news";
export const NEWS_CATEGORIES = ["news", "price", "infrastructure", "event", "guide"] as const;
export const VIDEO_RESORTS = ["gudauri", "bakuriani", "kazbegi"] as const;

/** Published posts, plus the slugs of all posts: a hidden one must not come back from the bundled copy. */
async function loadPosts(): Promise<{ posts: Article[]; slugs: string[] }> {
  const [{ db }, { newsPosts }, { desc }] = await Promise.all([
    import("@/db/client"),
    import("@/db/schema"),
    import("drizzle-orm"),
  ]);
  const rows = await db
    .select()
    .from(newsPosts)
    .orderBy(desc(newsPosts.publishedAt));
  const bundled = new Map(articles.map((a) => [a.slug, a]));
  const posts = rows.filter((r) => r.status === "published").map((r): Article => ({
    slug: r.slug,
    locale: "all",
    template: "news",
    title: r.title,
    excerpt: r.excerpt,
    body: r.body,
    category: r.category,
    resort: (r.resort ?? undefined) as ResortSlug | undefined,
    author: "georgiawinter",
    publishedAt: (r.publishedAt ?? r.createdAt).toISOString(),
    updatedAt: r.updatedAt.toISOString(),
    sourceUrl: r.sourceUrl ?? undefined,
    sourceName: r.sourceName ?? undefined,
    youtubeId: r.youtubeId ?? undefined,
    cover: bundled.get(r.slug)?.cover,
    ctaRoute: bundled.get(r.slug)?.ctaRoute,
  }));
  return { posts, slugs: rows.map((r) => r.slug) };
}

const cachedPosts = unstable_cache(loadPosts, ["news-posts-v2"], { tags: [NEWS_TAG], revalidate: 900 });

/** Posts published from the admin, merged with the articles kept in code. */
export async function getArticles(): Promise<Article[]> {
  if (!dbEnabled()) return articles;
  const { posts, slugs } = await cachedPosts().catch((err) => {
    console.error("[news] database unavailable", err);
    return { posts: [] as Article[], slugs: [] as string[] };
  });
  const taken = new Set(slugs);
  return [...posts, ...articles.filter((a) => !taken.has(a.slug))].sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt),
  );
}

export async function getResortVideos(resort: string): Promise<(ResortVideo & { at: string })[]> {
  return (await getArticles()).flatMap((a) =>
    a.youtubeId && a.resort === resort
      ? [{ youtubeId: a.youtubeId, title: a.title, description: a.excerpt, at: a.publishedAt }]
      : [],
  );
}
