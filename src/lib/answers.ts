import "server-only";
import { articles } from "@/content/articles";
import type { Article } from "@/content/types";
import type { Locale } from "@/i18n/routing";
import { getRoutes } from "./catalog";
import { getPrices } from "./content";
import { fillPriceFacts } from "./price-facts";
import { fillRouteFacts } from "./route-facts";

export type Answer = Article & { text: string; followUps: { q: string; a: string }[] };

/** Question pages with current prices and times filled in. */
export async function getAnswers(locale: Locale): Promise<Answer[]> {
  const [routes, prices] = await Promise.all([getRoutes(), getPrices()]);
  return articles.flatMap((a) => {
    if (a.template !== "qa") return [];
    const price = prices.find((p) => p.resort === a.resort);
    const fill = (raw: string) => {
      const priced = fillPriceFacts(raw, price);
      return priced && fillRouteFacts(priced, routes, locale);
    };
    const text = fill((a.oneSentenceAnswer ?? a.excerpt)[locale]);
    if (!text) return [];
    const followUps = (a.faqs ?? []).flatMap((f) => {
      const answer = fill(f.a[locale]);
      return answer ? [{ q: f.q[locale], a: answer }] : [];
    });
    return [{ ...a, text, followUps }];
  });
}
