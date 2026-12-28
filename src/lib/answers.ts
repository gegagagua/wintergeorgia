import "server-only";
import { articles } from "@/content/articles";
import type { Article } from "@/content/types";
import type { Locale } from "@/i18n/routing";
import { getRoutes } from "./catalog";
import { fillRouteFacts } from "./route-facts";

export type Answer = Article & { text: string; followUps: { q: string; a: string }[] };

/** Question pages with current prices and times filled in. */
export async function getAnswers(locale: Locale): Promise<Answer[]> {
  const routes = await getRoutes();
  return articles.flatMap((a) => {
    if (a.template !== "qa") return [];
    const text = fillRouteFacts((a.oneSentenceAnswer ?? a.excerpt)[locale], routes, locale);
    if (!text) return [];
    const followUps = (a.faqs ?? []).flatMap((f) => {
      const answer = fillRouteFacts(f.a[locale], routes, locale);
      return answer ? [{ q: f.q[locale], a: answer }] : [];
    });
    return [{ ...a, text, followUps }];
  });
}
