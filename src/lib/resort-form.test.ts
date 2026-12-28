import { describe, expect, it } from "vitest";
import { resorts } from "@/content/resorts";
import { highlightsToText, liftsToText, parseHighlights, parseLifts } from "./resort-form";

describe("resort form text", () => {
  it("survives a round trip for every resort", () => {
    for (const r of resorts) {
      expect(parseLifts(liftsToText(r.lifts))).toEqual(r.lifts ?? []);
      expect(parseHighlights(highlightsToText(r.highlights))).toEqual(r.highlights);
    }
  });
  it("rejects lines it cannot read", () => {
    expect(parseLifts("Sadzele | rocket")).toBeNull();
    expect(parseLifts("Sadzele | chair | many")).toBeNull();
    expect(parseLifts("Sadzele | chair")).toEqual([{ name: "Sadzele", kind: "chair" }]);
    expect(parseHighlights({ en: "a\nb", ru: "a", ka: "a\nb" })).toBeNull();
  });
});
