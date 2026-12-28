import { describe, expect, it } from "vitest";
import { events } from "@/content/events";
import { hasStartTime } from "./dates";

describe("hasStartTime", () => {
  it("treats midnight in Tbilisi as an hour that is not announced", () => {
    expect(hasStartTime("2027-02-20T00:00:00+04:00")).toBe(false);
    expect(hasStartTime("2027-02-20T00:00:00Z")).toBe(true);
    expect(hasStartTime("2027-01-06T21:00:00+04:00")).toBe(true);
  });
  it("every event ends after it starts and links to its source", () => {
    for (const e of events) {
      expect(e.ticketUrl, e.slug).toMatch(/^https:/);
      if (e.endsAt) expect(Date.parse(e.endsAt), e.slug).toBeGreaterThan(Date.parse(e.startsAt));
    }
  });
});
