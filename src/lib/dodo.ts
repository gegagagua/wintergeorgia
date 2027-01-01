import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";

/** Thin Dodo Payments client, ported from the SMS project. https://docs.dodopayments.com/api-reference */

const HOSTS = { test: "https://test.dodopayments.com", live: "https://live.dodopayments.com" } as const;
const MAX_SKEW_SECONDS = 300;

type Config = { apiKey: string; webhookSecret: string; productId: string; baseUrl: string };

/** Null until every key is set: the site then takes bookings without online payment. */
export function dodoConfig(): Config | null {
  const apiKey = process.env.DODO_API_KEY;
  const webhookSecret = process.env.DODO_WEBHOOK_SECRET;
  const productId = process.env.DODO_PRODUCT_ID;
  if (!apiKey || !webhookSecret || !productId) return null;
  const mode = process.env.DODO_MODE === "live" ? "live" : "test";
  // The override exists for the test suite, and never applies to live keys.
  const baseUrl = (mode === "test" && process.env.DODO_TEST_BASE_URL) || HOSTS[mode];
  return { apiKey, webhookSecret, productId, baseUrl };
}

export const dodoEnabled = (): boolean => dodoConfig() !== null;

/** `definite` is false when Dodo may have acted on the request although we got no clear answer. */
export class DodoError extends Error {
  constructor(message: string, readonly definite: boolean) {
    super(message);
  }
}

async function post<T>(path: string, body: unknown, schema: z.ZodType<T>): Promise<T> {
  const config = dodoConfig();
  if (!config) throw new DodoError("Dodo is not configured", true);
  let res: Response;
  try {
    res = await fetch(`${config.baseUrl}${path}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${config.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
  } catch (err) {
    throw new DodoError(`${path}: ${err instanceof Error ? err.message : "no answer"}`, false);
  }
  const text = await res.text().catch(() => "");
  if (!res.ok) throw new DodoError(`${path}: HTTP ${res.status} ${text.slice(0, 300)}`, res.status < 500);
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw new DodoError(`${path}: answer is not JSON`, false);
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success) throw new DodoError(`${path}: unexpected answer`, false);
  return parsed.data;
}

const checkoutSchema = z.object({ session_id: z.string().min(1), checkout_url: z.url({ protocol: /^https?$/ }) });

export async function createCheckout(input: {
  ref: string;
  cents: number;
  email: string;
  name: string;
  returnUrl: string;
  expiresInMinutes: number;
}) {
  const session = await post(
    "/checkouts",
    {
      // The product must be "pay what you want": only then does Dodo use the amount sent here.
      product_cart: [{ product_id: dodoConfig()?.productId, quantity: 1, amount: input.cents }],
      customer: { email: input.email, name: input.name },
      billing_currency: "USD",
      feature_flags: { allow_currency_selection: false, allow_discount_code: false },
      session_expires_in_minutes: input.expiresInMinutes,
      return_url: input.returnUrl,
      metadata: { booking_ref: input.ref },
    },
    checkoutSchema,
  );
  return { sessionId: session.session_id, url: session.checkout_url };
}

const refundStatus = z.enum(["succeeded", "failed", "pending", "review"]);

/** Omit `cents` to return the whole payment. */
export async function createRefund(input: { paymentId: string; cents?: number; reason: string }) {
  const refund = await post(
    "/refunds",
    {
      payment_id: input.paymentId,
      reason: input.reason,
      ...(input.cents === undefined
        ? {}
        : {
            currency: "USD",
            items: [{ item_id: dodoConfig()?.productId, amount: input.cents, tax_inclusive: true }],
          }),
    },
    z.object({ status: refundStatus }),
  );
  return refund.status;
}

/**
 * Standard Webhooks: HMAC-SHA256 over "{id}.{timestamp}.{body}" with the
 * base64-decoded secret (after `whsec_`); the header holds "v1,<signature>" values.
 */
export function verifyWebhook(headers: Headers, body: string, now = Date.now()): boolean {
  // Needs the secret only, so payments already taken still arrive when new ones are switched off.
  const secret = process.env.DODO_WEBHOOK_SECRET;
  const id = headers.get("webhook-id");
  const timestamp = headers.get("webhook-timestamp") ?? "";
  if (!secret || !id || !/^\d+$/.test(timestamp)) return false;
  if (Math.abs(now / 1000 - Number(timestamp)) > MAX_SKEW_SECONDS) return false;
  const key = Buffer.from(secret.replace(/^whsec_/, ""), "base64");
  if (key.length === 0) return false;
  const expected = createHmac("sha256", key).update(`${id}.${timestamp}.${body}`).digest();
  return (headers.get("webhook-signature") ?? "").split(/\s+/).some((part) => {
    const [version, signature = ""] = part.split(",", 2);
    const given = Buffer.from(signature, "base64");
    return version === "v1" && given.length === expected.length && timingSafeEqual(given, expected);
  });
}

export const webhookSchema = z.object({
  type: z.string(),
  data: z.looseObject({
    payment_id: z.string().optional(),
    checkout_session_id: z.string().nullish(),
    total_amount: z.number().int().optional(),
    amount: z.number().int().nullish(),
    currency: z.string().nullish(),
    metadata: z.record(z.string(), z.unknown()).nullish(),
  }),
});
export type DodoEvent = z.infer<typeof webhookSchema>;
