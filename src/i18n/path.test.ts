import { describe, expect, it } from "vitest";
import { localePath, stripLocale } from "./path";

describe("localePath", () => {
  it("adds the prefix for ru and ka only", () => {
    expect(localePath("/prices", "en")).toBe("/prices");
    expect(localePath("/prices", "ka")).toBe("/ka/prices");
    expect(localePath("/", "ka")).toBe("/ka");
    expect(localePath("/", "en")).toBe("/");
    expect(localePath("/?a=1#book", "ru")).toBe("/ru?a=1#book");
  });
  it("leaves anchors, mail and outside links alone", () => {
    for (const href of ["#book", "mailto:a@b.ge", "https://example.com/x", "//cdn.example.com"]) {
      expect(localePath(href, "ka")).toBe(href);
    }
  });
  it("builds a query", () => {
    expect(localePath({ pathname: "/journal", query: { category: "news" } }, "ka")).toBe("/ka/journal?category=news");
  });
});

describe("stripLocale", () => {
  it("removes a language prefix and nothing else", () => {
    expect(stripLocale("/ka/prices")).toBe("/prices");
    expect(stripLocale("/ka")).toBe("/");
    expect(stripLocale("/kazbegi")).toBe("/kazbegi");
    expect(stripLocale("/")).toBe("/");
  });
});
