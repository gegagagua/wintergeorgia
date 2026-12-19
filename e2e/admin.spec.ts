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
    for (const path of ["", "/bookings", "/routes", "/road-status", "/channels"]) {
      expect((await page.goto(`/admin${path}`))?.status(), path).toBe(200);
    }
    await admin.close();
  });
});
