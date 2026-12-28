import { expect, test } from "@playwright/test";

/**
 * Needs a server on a disposable database, started with the same credentials:
 *   E2E_ADMIN=user:password PORT=3131 playwright test admin
 */
const [username = "", password = ""] = (process.env.E2E_ADMIN ?? "").split(":");
const ROUTE = "/transfers/tbilisi-bakuriani";

test.describe("admin", () => {
  test.skip(!process.env.E2E_ADMIN, "E2E_ADMIN is not set");

  test("asks for credentials", async ({ request }) => {
    expect((await request.get("/admin")).status()).toBe(401);
  });

  test("price edits reach the site, and only with credentials", async ({ browser, baseURL, playwright }) => {
    const admin = await browser.newContext({ baseURL, httpCredentials: { username, password } });
    const page = await admin.newPage();
    const setPrice = async (price: string) => {
      await page.goto("/admin/routes");
      const row = page.locator("details", { hasText: "თბილისი → ბაკურიანი" });
      await row.locator("summary").click();
      await row.locator('[name="price_sedan"]').fill(price);
      const sent = page.waitForRequest((r) => r.method() === "POST" && r.url().includes("/admin/routes"));
      await row.getByRole("button", { name: "როუტის შენახვა" }).click();
      await expect(page.getByRole("status")).toBeVisible();
      return sent;
    };

    const anonymous = await playwright.request.newContext({ baseURL });
    const publicPrice = async () =>
      ((await (await anonymous.get(`/api${ROUTE.replace("transfers", "routes")}/quote?vehicleClass=sedan&pax=2`)).json()) as { amountGel: number }).amountGel;

    const saved = await setPrice("231");
    expect(await publicPrice()).toBe(231);
    expect(await (await anonymous.get(ROUTE)).text()).toContain("231");

    await setPrice("220");
    expect(await publicPrice()).toBe(220);

    // Replay the recorded 231 save. With credentials it must work, otherwise
    // the refusals below would prove nothing.
    const body = saved.postDataBuffer();
    expect(body, "recorded request body").toBeTruthy();
    const { authorization: _a, cookie: _c, host: _h, "content-length": _l, connection: _n, ...headers } = await saved.allHeaders();
    const replay = (path: string, authorization?: string) =>
      anonymous.post(path, {
        headers: { ...headers, ...(authorization ? { authorization } : {}) },
        data: body!,
        maxRedirects: 0,
      });
    const basic = `Basic ${Buffer.from(`${username}:${password}`).toString("base64")}`;
    await replay("/admin/routes", basic);
    expect(await publicPrice(), "control: replay with credentials").toBe(231);
    await setPrice("220");
    for (const path of ["/admin/routes", "/", "/ka/transfers"]) {
      await replay(path).catch(() => undefined);
      expect(await publicPrice(), `anonymous replay to ${path}`).toBe(220);
    }
    await admin.close();
  });

  test("road and snow reports reach the site", async ({ browser, baseURL }) => {
    const admin = await browser.newContext({ baseURL, httpCredentials: { username, password } });
    const page = await admin.newPage();
    await page.goto("/admin/road-status");
    const road = page.locator("form", { hasText: "ბაკურიანის გზა" });
    await road.locator('[name="status"]').selectOption("limited");
    await road.locator('[name="restriction"]').selectOption("chains");
    await road.getByRole("button").click();
    await expect(page.getByRole("status")).toBeVisible();
    const snow = page.locator("form", { hasText: "ბაკურიანი" }).filter({ has: page.locator('[name="topCm"]') });
    for (const [name, value] of Object.entries({ topCm: "87", baseCm: "41", new24hCm: "6", liftsOpen: "5", liftsTotal: "6" })) {
      await snow.locator(`[name="${name}"]`).fill(value);
    }
    await snow.getByRole("button").click();
    await expect(page.getByRole("status")).toBeVisible();

    await page.goto("/road-status");
    await expect(page.getByRole("main")).toContainText("Chains required");
    await page.goto("/ka/snow-report");
    await expect(page.getByRole("main")).toContainText("87");
    await admin.close();
  });

  test("a news draft stays private until it is published", async ({ browser, baseURL, request }) => {
    expect((await request.post("/api/cron/news")).status()).toBe(401);
    const admin = await browser.newContext({ baseURL, httpCredentials: { username, password } });
    const page = await admin.newPage();
    const title = `E2E news ${Date.now()}`;
    await page.goto("/admin/news");
    await page.getByText("სიახლის ხელით დამატება").click();
    const form = page.locator("form").nth(1);
    for (const l of ["ka", "en", "ru"])
      for (const part of ["title", "excerpt", "body"]) await form.locator(`[name="${part}_${l}"]`).fill(`${title} ${l}`);
    await form.locator('[name="sourceUrl"]').fill("https://example.com/story");
    await form.getByRole("button", { name: "დრაფტად შენახვა" }).click();
    await expect(page.getByRole("status")).toBeVisible();
    await page.goto("/journal");
    await expect(page.getByText(`${title} en`)).toHaveCount(0);

    await page.goto("/admin/news");
    const row = page.locator("details", { has: page.locator("summary", { hasText: title }) });
    await row.locator("summary").click();
    await row.getByRole("button", { name: "გამოქვეყნება" }).click();
    await expect(page.getByRole("status")).toBeVisible();
    await page.goto("/ka/journal");
    await page.getByText(`${title} ka`).first().click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(`${title} ka`);
    await expect(page.getByRole("main").getByRole("link", { name: "example.com" })).toBeVisible();

    await page.goto("/admin/news");
    await row.locator("summary").click();
    await row.getByRole("button", { name: "დამალვა" }).click();
    await expect(page.getByRole("status")).toBeVisible();
    await page.goto("/ka/journal");
    await expect(page.getByText(`${title} ka`)).toHaveCount(0);
    await admin.close();
  });

  test("adds a vehicle and opens every admin page", async ({ browser, baseURL }) => {
    const admin = await browser.newContext({ baseURL, httpCredentials: { username, password } });
    const page = await admin.newPage();
    const name = `Test van ${Date.now()}`;
    await page.goto("/admin/vehicles");
    const form = page.locator("form").first();
    await form.locator('[name="name"]').fill(name);
    await form.locator('[name="vehicleClass"]').selectOption("minivan");
    await form.locator('[name="seats"]').fill("7");
    await form.getByRole("button", { name: "მანქანის დამატება" }).click();
    await expect(page.locator("summary", { hasText: name })).toBeVisible();
    for (const path of ["", "/bookings", "/routes", "/road-status", "/news", "/channels", "/resorts", "/prices", "/events", "/places", "/webcams", "/settings"]) {
      expect((await page.goto(`/admin${path}`))?.status(), path).toBe(200);
    }
    await admin.close();
  });
});
