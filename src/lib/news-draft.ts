import "server-only";
import { desc } from "drizzle-orm";
import { articles } from "@/content/articles";
import { findResort } from "@/content/resorts";
import { tbilisiDate } from "./dates";
import { VIDEO_RESORTS } from "./news";
import { draftNews } from "./news-agent";

/** Runs the agent once and stores what it wrote as an unpublished draft. */
export async function createDraft(): Promise<"saved" | "key" | "nothing" | "agent"> {
  if (!process.env.ANTHROPIC_API_KEY) return "key";
  const [{ db }, { newsPosts }, { default: Anthropic }] = await Promise.all([
    import("@/db/client"),
    import("@/db/schema"),
    import("@anthropic-ai/sdk"),
  ]);
  const recent = await db
    .select({ title: newsPosts.title })
    .from(newsPosts)
    .orderBy(desc(newsPosts.createdAt))
    .limit(60);
  const today = tbilisiDate();
  const focus = VIDEO_RESORTS[Math.floor(Date.parse(today) / 86_400_000) % VIDEO_RESORTS.length]!;
  try {
    const result = await draftNews(new Anthropic(), {
      today,
      focus: findResort(focus)?.name.en ?? focus,
      covered: [...recent, ...articles.slice(0, 30)].map((a) => a.title.en),
    });
    if (!result.ok) return result.reason === "nothing" ? "nothing" : "agent";
    await db.insert(newsPosts).values({ ...result.draft, slug: newsSlug(result.draft.title.en, today) });
    return "saved";
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError) return "key";
    console.error("[news-agent]", err instanceof Error ? err.message : err);
    return "agent";
  }
}

export function newsSlug(title: string, date: string): string {
  const words = title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `${words.slice(0, 70).replace(/-$/, "") || "news"}-${date}-${Math.random().toString(36).slice(2, 6)}`;
}
