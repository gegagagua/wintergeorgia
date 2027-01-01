import { NextResponse, type NextRequest } from "next/server";
import { verifyWebhook, webhookSchema } from "@/lib/dodo";
import { applyDodoEvent } from "@/lib/payment";

/** Payment events from Dodo. The only way a booking becomes paid. */
export async function POST(request: NextRequest) {
  const body = await request.text();
  if (!verifyWebhook(request.headers, body)) {
    console.warn("[dodo] rejected a webhook with a bad signature");
    return NextResponse.json({ error: "invalid_signature" }, { status: 401 });
  }
  let json: unknown;
  try {
    json = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  const event = webhookSchema.safeParse(json);
  // Signed but not about a payment: accept it, or Dodo keeps repeating it.
  if (!event.success) return new NextResponse(null, { status: 204 });
  try {
    await applyDodoEvent(event.data);
  } catch (err) {
    console.error("[dodo] webhook failed, Dodo will repeat it:", err);
    return NextResponse.json({ error: "temporarily_unavailable" }, { status: 503 });
  }
  return new NextResponse(null, { status: 204 });
}
