import { describe, expect, it } from "vitest";
import { clickEvent, transferProps } from "./analytics";

const at = (href: string | undefined, path = "/", text = "Label") => clickEvent({ href, text, placement: "content", path });

describe("clickEvent", () => {
  it("names the transfer that was picked, in any language", () => {
    for (const href of ["/transfers/tbilisi-gudauri", "/ka/transfers/tbilisi-gudauri", "/ru/transfers/tbilisi-gudauri"]) {
      expect(at(href)).toMatchObject(["select_item", { route: "tbilisi-gudauri", items: [{ item_id: "tbilisi-gudauri" }] }]);
    }
  });

  it("tells booking buttons from other links", () => {
    expect(at("/ka/transfers")[0]).toBe("book_click");
    expect(at("/transfers/tbilisi-gudauri#book")[0]).toBe("book_click");
    expect(at("/ka/webcams")).toEqual(["site_click", { link_text: "Label", link_url: "/webcams", placement: "content" }]);
    expect(at("/ka")[1]).toMatchObject({ link_url: "/" });
  });

  it("reports the contact method, never the number or address", () => {
    const links = { phone: "tel:+995555000000", email: "mailto:a@b.ge", whatsapp: "https://wa.me/995555000000", messenger: "https://m.me/page" };
    for (const [method, href] of Object.entries(links)) expect(at(href)).toEqual(["contact_click", { method, placement: "content" }]);
  });

  it("keeps booking details out on the confirmation page", () => {
    const sent = JSON.stringify(at("/ka/transfers/confirmation/GW-ABC123", "/transfers/confirmation/GW-ABC123", "Nino"));
    expect(sent).not.toMatch(/GW-|Nino/);
  });
});

it("sends the price as quoted, in whole dollars", () => {
  expect(transferProps("x", "sedan", 62)).toMatchObject({ value: 62, currency: "USD", items: [{ price: 62, item_variant: "sedan" }] });
});
