import { expect, test } from "@playwright/test";

/**
 * Full booking flow, green from Phase 3 onward.
 * Runs without Dodo keys, so nothing is charged, and verifies the confirmation page.
 */
test("book a Tbilisi Airport → Gudauri sedan transfer", async ({ page }) => {
  await page.goto("/transfers/tbilisi-airport-gudauri");
  await expect(page.getByRole("heading", { name: /Tbilisi Airport.*Gudauri/i })).toBeVisible();

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 3);
  const iso = tomorrow.toISOString().slice(0, 10);

  // Pick a whole-vehicle class so pax=2 is valid.
  await page.getByRole("radio", { name: /^Sedan/i }).check();

  await page.locator("#travelDate").fill(iso);
  await page.locator("#travelTime").fill("14:30");
  await page.locator("#pax").fill("2");
  await page.locator("#name").fill("Nino Test");
  await page.locator("#phone").fill("+995555123456");
  await page.locator("#email").fill("nino@example.com");
  await page.locator("#pickup").fill("Freedom Square 2");

  await Promise.all([
    page.waitForURL(/\/transfers\/confirmation\/GW-/),
    page.getByRole("button", { name: /Book the transfer/i }).click(),
  ]);

  await expect(page.getByText(/Booking confirmed/i)).toBeVisible();

  // The customer sees everything they booked, not just a reference.
  const main = page.getByRole("main");
  for (const detail of ["Nino Test", "+995555123456", "nino@example.com", "Freedom Square 2", "Sedan", "14:30", "$70"]) {
    await expect(main).toContainText(detail);
  }
});

test("the car picked on the home page is kept on the route page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Minivan" }).click();
  await page.getByRole("button", { name: "Continue booking" }).click();
  await page.waitForURL(/vehicle=minivan/);
  await expect(page.locator('input[name="vehicleClass"][value="minivan"]')).toBeChecked();
});

test("a route page opened directly never shows a zero price", async ({ page }) => {
  await page.goto("/transfers/tbilisi-airport-gudauri");
  const form = page.locator("#book form");
  await expect(form.locator('input[name="vehicleClass"][value="sedan"]')).toBeChecked();
  await expect(form).not.toContainText(/\$0(\D|$)/);
  await form.locator("label", { hasText: "Shared seat" }).click();
  await expect(form).toContainText("One booking covers 1 seat");
});

test("analytics hears the whole booking, without personal details", async ({ page }) => {
  // Kept in the browser's storage, because the list must survive page loads.
  await page.addInitScript(() => {
    window.__gw_event = (event, props) => {
      const seen = JSON.parse(localStorage.getItem("seen") ?? "[]") as unknown[];
      localStorage.setItem("seen", JSON.stringify([...seen, [event, props]]));
    };
  });
  const seen = () => page.evaluate(() => JSON.parse(localStorage.getItem("seen") ?? "[]") as [string, Record<string, unknown>][]);

  await page.goto("/transfers");
  await page.locator('main a[href="/transfers/tbilisi-airport-gudauri"]').first().click();
  await page.waitForURL(/tbilisi-airport-gudauri/);
  await page.locator("#book form label", { hasText: "Minivan" }).click();
  await page.getByRole("button", { name: /Book the transfer/i }).click(); // empty: the browser refuses
  await page.locator("#name").fill("Nino Test");
  await page.locator("#phone").fill("+995555123456");
  await page.locator("#email").fill("nino@example.com");
  await page.getByRole("button", { name: /Book the transfer/i }).click();
  await page.waitForURL(/\/transfers\/confirmation\/GW-/);
  await expect.poll(async () => (await seen()).map(([e]) => e)).toEqual([
    "select_item", "view_item", "vehicle_selected", "begin_checkout", "booking_error", "booking_submitted", "booking_confirmed",
  ]);
  const events = await seen();
  expect(events[0]![1]).toMatchObject({ route: "tbilisi-airport-gudauri" });
  expect(events[4]![1]).toMatchObject({ reason: "field", field: "name" });
  expect(events[6]![1]).toMatchObject({ vehicle: "minivan", currency: "USD", payment: "later" });
  await expect(page.getByRole("main")).toContainText(`$${events[6]![1].value}`); // dollars, as shown
  expect(JSON.stringify(events)).not.toMatch(/Nino|555123456|example\.com|GW-/);

  await page.reload();
  await page.waitForLoadState("networkidle");
  expect(await seen()).toHaveLength(7);
});

test("analytics hears about a booking form left half filled", async ({ page }) => {
  await page.addInitScript(() => {
    window.__gw_event = (event, props) => {
      if (event === "booking_abandoned") localStorage.setItem("left", JSON.stringify(props));
    };
  });
  await page.goto("/transfers/tbilisi-airport-gudauri");
  await page.locator("#phone").fill("+995555123456");
  await page.goto("/transfers");
  expect(await page.evaluate(() => localStorage.getItem("left"))).toContain('"last_field":"phone"');
});
