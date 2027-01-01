import { describe, expect, it } from "vitest";
import { articles } from "@/content/articles";
import { routes } from "@/content/routes";
import { fillRouteFacts } from "./route-facts";

describe("fillRouteFacts", () => {
  it("fills distance, time and prices from the route", () => {
    const [r] = routes.filter((x) => x.slug === "tbilisi-gudauri");
    const cheapest = Math.min(...[r!.prices.sedan, r!.prices.minivan].map((p) => p!.priceUsd));
    expect(fillRouteFacts("{tbilisi-gudauri.km} / {tbilisi-gudauri.time} / {tbilisi-gudauri.car}", routes, "en")).toBe(
      `${r!.distanceKm} / 2 h 15 min / $${cheapest}`,
    );
  });

  it("returns null when the route or the price is gone", () => {
    expect(fillRouteFacts("{no-such-route.km}", routes, "en")).toBeNull();
    expect(fillRouteFacts("{tbilisi-bakuriani.seat}", routes, "en")).toBeNull();
  });

  it("resolves every published answer in every language", () => {
    const open = articles.filter((a) => a.template === "qa" && !a.draft);
    expect(open.length).toBeGreaterThan(0);
    for (const a of open)
      for (const l of ["en", "ru", "ka"] as const)
        for (const text of [a.oneSentenceAnswer!, ...a.faqs!.flatMap((f) => [f.q, f.a])])
          expect(fillRouteFacts(text[l], routes, l)).toBeTruthy();
  });
});
