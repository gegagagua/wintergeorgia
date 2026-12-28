import { describe, expect, it } from "vitest";
import { resorts } from "@/content/resorts";
import { prices } from "@/content/prices";
import { fillPriceFacts } from "./price-facts";

describe("fillPriceFacts", () => {
  const price = { resort: "gudauri", season: "2026/27", asOf: "2026-12-29", liftPassDayGel: 90 } as const;
  it("fills known figures", () => {
    expect(fillPriceFacts("{pass.day} GEL in {pass.season}", price)).toBe("90 GEL in 2026/27");
  });
  it("gives nothing when a figure is unknown", () => {
    expect(fillPriceFacts("{pass.week} GEL", price)).toBeNull();
    expect(fillPriceFacts("{pass.day} GEL", undefined)).toBeNull();
  });
  it("knows every token used in the resort texts", () => {
    for (const r of resorts) {
      for (const f of r.faqs ?? []) {
        for (const text of Object.values(f.a)) {
          expect(fillPriceFacts(text, prices.find((p) => p.resort === r.slug)), text).not.toBeNull();
        }
      }
    }
  });
});
