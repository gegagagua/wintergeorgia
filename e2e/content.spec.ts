import { expect, test, type Page } from "@playwright/test";

/** Content edited in the admin reaches the public pages. Same setup as admin.spec.ts. */
const [username = "", password = ""] = (process.env.E2E_ADMIN ?? "").split(":");

test.describe("content admin", () => {
  test.skip(!process.env.E2E_ADMIN, "E2E_ADMIN is not set");
  test.use({ httpCredentials: { username, password } });

  const saved = (page: Page) => expect(page.getByRole("status")).toBeVisible();

  test("a pass price reaches the price list, the resort page and its texts", async ({ page }) => {
    const set = async (value: string) => {
      await page.goto("/admin/prices");
      const form = page.locator("form", { hasText: "გუდაური" }).first();
      await form.locator('[name="liftDayVisitorTetri"]').fill(value);
      await form.getByRole("button").click();
      await saved(page);
    };
    await set("123");
    await page.goto("/prices");
    await expect(page.getByRole("row", { name: /Gudauri/ }).first()).toContainText("123 ₾");
    await page.goto("/resorts/gudauri");
    await expect(page.getByText(/An adult day pass is 123 GEL/)).toBeVisible();
    await set("120");
  });

  test("season dates and a forced season state reach the resort page", async ({ page }) => {
    const set = async (state: string) => {
      await page.goto("/admin/resorts");
      const row = page.locator("details", { has: page.locator("summary", { hasText: "ბაკურიანი" }) }).first();
      await row.locator("summary").first().click();
      await row.locator('[name="seasonState"]').selectOption(state);
      await row.getByRole("button", { name: "შენახვა" }).click();
      await saved(page);
    };
    await set("closed");
    await page.goto("/resorts/bakuriani");
    await expect(page.getByRole("main")).toContainText("Season closed");
    await set("auto");
    await page.goto("/resorts/bakuriani");
    await expect(page.getByRole("main")).not.toContainText("Season closed");
  });

  test("an organiser's event waits for the owner", async ({ page, request }) => {
    const title = `E2E event ${Date.now()}`;
    const start = new Date(Date.now() + 40 * 86_400_000);
    const sent = await request.post("/api/events/submit", {
      data: {
        title, body: "A test event that nobody should attend.", resort: "bakuriani", category: "family",
        startsAt: start.toISOString(), organiserName: "Test", organiserEmail: "test@example.com",
      },
    });
    expect(sent.status()).toBe(200);
    await page.goto("/events");
    await expect(page.getByText(title)).toHaveCount(0);

    const row = page.locator("details", { has: page.locator("summary", { hasText: title }) });
    await page.goto("/admin/events");
    await row.locator("summary").click();
    for (const part of ["title", "body"])
      for (const l of ["ka", "ru"]) await row.locator(`[name="${part}_${l}"]`).fill(`${title} ${l}`);
    await row.getByRole("button", { name: "გამოქვეყნება" }).click();
    await saved(page);
    await page.goto("/ka/events");
    await page.getByText(`${title} ka`).first().click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(`${title} ka`);

    await page.goto("/admin/events");
    await row.locator("summary").click();
    await row.getByRole("button", { name: "დამალვა" }).click();
    await saved(page);
    await page.goto("/ka/events");
    await expect(page.getByText(`${title} ka`)).toHaveCount(0);
  });

  test("a review needs a real booking, then shows on the home page", async ({ browser, baseURL }) => {
    const admin = await browser.newContext({ baseURL, httpCredentials: { username, password } });
    const page = await admin.newPage();
    const date = new Date(Date.now() + 5 * 86_400_000).toISOString().slice(0, 10);
    const res = await page.request.post("/api/bookings", {
      data: {
        routeSlug: "tbilisi-gudauri", travelDate: date, travelTime: "10:00", pax: 2, luggage: 1, skiCount: 0, vehicleClass: "sedan",
        customerName: "Review Test", phone: "+995555123456", email: "review@example.com", locale: "en", extras: {}, amountGel: 160,
      },
    });
    const { ref } = (await res.json()) as { ref: string };
    const add = async (bookingRef: string) => {
      await page.goto("/admin/reviews");
      await page.locator('[name="bookingRef"]').fill(bookingRef);
      await page.locator('[name="authorFirstName"]').fill("Anna");
      await page.locator('[name="body"]').fill("The driver was waiting at arrivals.");
      await page.getByRole("button", { name: "დამატება" }).click();
    };
    await add("GW-NOPE");
    await expect(page.locator("main [role=alert], [role=alert]").first()).toContainText("ჯავშანი ვერ მოიძებნა");
    await add(ref);
    await expect(page.getByRole("status")).toBeVisible();
    await page.goto("/");
    await expect(page.getByRole("main")).toContainText("The driver was waiting at arrivals.");

    await page.goto("/admin/reviews");
    await page.locator("li", { hasText: ref }).getByRole("button", { name: "წაშლა" }).click();
    await expect(page.getByRole("status")).toBeVisible();
    await page.goto("/");
    await expect(page.getByRole("main")).not.toContainText("The driver was waiting at arrivals.");
    await admin.close();
  });

  test("contacts appear in the footer and disappear when cleared", async ({ page }) => {
    const set = async (email: string) => {
      await page.goto("/admin/settings");
      await page.locator('[name="email"]').fill(email);
      await page.getByRole("button", { name: "შენახვა" }).click();
      await saved(page);
      await page.goto("/ka/prices");
    };
    await set("hello@example.org");
    await expect(page.getByRole("contentinfo").getByRole("link", { name: "hello@example.org" })).toBeVisible();
    await set("");
    await expect(page.getByRole("contentinfo").getByText("hello@example.org")).toHaveCount(0);
  });
});

test("links open without a full reload and keep the language", async ({ page }) => {
  await page.goto("/ka");
  await page.evaluate(() => Object.assign(window, { stayed: true }));
  await page.getByRole("contentinfo").locator('a[href="/ka/prices"]').click();
  await page.waitForURL("**/ka/prices");
  expect(await page.evaluate(() => "stayed" in window)).toBe(true);
});
