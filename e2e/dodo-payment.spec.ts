import { createHmac } from "node:crypto";
import { createServer, type Server } from "node:http";
import { expect, test, type APIRequestContext, type Page } from "@playwright/test";

/**
 * Card payment against a stand-in for Dodo. Needs a server started with the
 * DODO_* test variables and DODO_TEST_BASE_URL=http://localhost:<E2E_DODO_PORT>.
 */
const port = Number(process.env.E2E_DODO_PORT ?? 0);
const secret = process.env.DODO_WEBHOOK_SECRET ?? "";
const [username = "", password = ""] = (process.env.E2E_ADMIN ?? "").split(":");

test.skip(!port || !secret || !password, "needs the Dodo stand-in");
test.describe.configure({ mode: "serial" });

type Checkout = { product_cart: { amount: number }[]; return_url: string; metadata: { booking_ref: string } };
type Refund = { payment_id: string; items?: { amount: number }[] };
let dodo: Server;
let down = false;
const checkouts = new Map<string, Checkout>();
const refunds: Refund[] = [];

test.beforeAll(async () => {
  dodo = createServer((req, res) => {
    let body = "";
    req.on("data", (chunk: Buffer) => (body += chunk.toString()));
    req.on("end", () => {
      if (req.method === "GET") {
        res.setHeader("Content-Type", "text/html");
        res.end("<h1>Stand-in payment page</h1>");
        return;
      }
      if (down) {
        res.writeHead(503).end();
        return;
      }
      res.setHeader("Content-Type", "application/json");
      if (req.url === "/refunds") {
        refunds.push(JSON.parse(body) as Refund);
        res.end(JSON.stringify({ status: "pending" }));
        return;
      }
      const checkout = JSON.parse(body) as Checkout;
      const session = `cks_${checkout.metadata.booking_ref}`;
      checkouts.set(checkout.metadata.booking_ref, checkout);
      res.end(JSON.stringify({ session_id: session, checkout_url: `http://localhost:${port}/pay/${session}` }));
    });
  });
  await new Promise<void>((resolve) => dodo.listen(port, resolve));
});

test.afterAll(async () => {
  await new Promise((resolve) => {
    dodo.close(resolve);
    dodo.closeAllConnections();
  });
});

async function webhook(request: APIRequestContext, event: unknown, key = secret) {
  const data = JSON.stringify(event);
  const ts = String(Math.floor(Date.now() / 1000));
  const signature = createHmac("sha256", Buffer.from(key.replace("whsec_", ""), "base64"))
    .update(`msg_1.${ts}.${data}`)
    .digest("base64");
  return request.post("/api/webhooks/dodo", {
    data,
    headers: {
      "Content-Type": "application/json",
      "webhook-id": "msg_1",
      "webhook-timestamp": ts,
      "webhook-signature": `v1,${signature}`,
    },
  });
}

/** Calendar date in Tbilisi, where trips start. */
const tbilisiDay = (days: number) =>
  new Date(Date.now() + days * 86_400_000).toLocaleDateString("sv-SE", { timeZone: "Asia/Tbilisi" });

async function fillBooking(page: Page, days: number, time = "14:30") {
  await page.goto("/transfers/tbilisi-airport-gudauri");
  await page.getByRole("radio", { name: /^Sedan/i }).check();
  await page.locator("#travelDate").fill(tbilisiDay(days));
  await page.locator("#travelTime").fill(time);
  await page.locator("#pax").fill("2");
  await page.locator("#name").fill("Nino Dodo");
  await page.locator("#phone").fill("+995555123456");
  await page.locator("#email").fill("nino@example.com");
  await page.locator("#pickup").fill("Freedom Square 2");
  await page.getByRole("button", { name: /Book the transfer/i }).click();
}

async function bookAndOpenPayment(page: Page, days: number, time?: string): Promise<string> {
  await fillBooking(page, days, time);
  await page.waitForURL(/\/pay\/cks_GW-/);
  return page.url().split("cks_")[1]!;
}

const paid = (ref: string) => ({
  type: "payment.succeeded",
  data: {
    payment_id: `pay_${ref}`,
    checkout_session_id: `cks_${ref}`,
    currency: "USD",
    total_amount: checkouts.get(ref)?.product_cart[0]?.amount,
    metadata: { booking_ref: ref },
  },
});

test("a booking is paid only after Dodo's signed message, then refunded from the admin", async ({ page, request, browser, baseURL }) => {
  const ref = await bookAndOpenPayment(page, 6);
  expect(checkouts.get(ref)?.product_cart[0]?.amount).toBe(7000);

  // Coming back proves nothing, whatever the address says.
  await page.goto(`${new URL(checkouts.get(ref)!.return_url).pathname}?status=succeeded`);
  await expect(page.getByRole("heading", { name: "Waiting for your payment" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Pay now" })).toHaveAttribute("href", /\/pay\/cks_/);
  expect((await webhook(request, paid(ref), "whsec_d3Jvbmc=")).status()).toBe(401);
  expect((await webhook(request, { ...paid(ref), type: "payment.failed" })).status()).toBe(204);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Waiting for your payment" })).toBeVisible();

  // The open page notices the payment without a reload.
  expect((await webhook(request, paid(ref))).status()).toBe(204);
  await expect(page.getByRole("heading", { name: "Booking confirmed" })).toBeVisible();
  await expect(page.getByRole("main")).toContainText("Paid online.");

  const context = await browser.newContext({ baseURL, httpCredentials: { username, password } });
  const admin = await context.newPage();
  await admin.goto("/admin/bookings");
  const row = admin.locator("details", { has: admin.locator("summary", { hasText: ref }) });
  await row.locator("summary").click();
  await expect(row).toContainText("გადახდილია ბარათით");
  await expect(row.locator('[name="amount"]')).toHaveValue("70");
  await row.locator('[name="amount"]').fill("35");
  await row.locator('[name="sure"]').check();
  await row.getByRole("button", { name: "თანხის დაბრუნება" }).click();
  await expect(admin.getByRole("status")).toBeVisible();
  expect(refunds).toMatchObject([{ payment_id: `pay_${ref}`, items: [{ amount: 3500 }] }]);
  await context.close();

  await page.reload();
  await expect(page.getByRole("main")).toContainText("We are sending $35 back");
  await webhook(request, { type: "refund.succeeded", data: { payment_id: `pay_${ref}`, amount: 3500, currency: "USD" } });
  await page.reload();
  await expect(page.getByRole("main")).toContainText("$35 was sent back");
});

test("cancelling needs the booking's email and returns half inside 24 hours", async ({ page, request }) => {
  const ref = await bookAndOpenPayment(page, 1, "00:05");
  await webhook(request, paid(ref));
  const cancel = (email: string) => request.post(`/api/bookings/${ref}/cancel`, { data: { email } });
  expect((await cancel("someone@example.com")).status()).toBe(404);
  expect(await (await cancel("Nino@example.com")).json()).toMatchObject({ refundUsd: 35, status: "refunded" });
  expect((await cancel("nino@example.com")).status()).toBe(409);
  expect(refunds.filter((r) => r.payment_id === `pay_${ref}`)).toHaveLength(1);
});

test("when Dodo is down the customer is told and stays on the form", async ({ page }) => {
  down = true;
  await fillBooking(page, 6);
  await expect(page.getByText("The payment page did not open and nothing was charged.")).toBeVisible();
  down = false;
});

test("the route page names the processor and the currency", async ({ page }) => {
  await page.goto("/transfers/tbilisi-airport-gudauri");
  await expect(page.getByRole("main")).toContainText("You pay in US dollars on the secure page of Dodo Payments");
});
