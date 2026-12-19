import { createHash, randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { tbilisiDate } from "@/lib/dates";
import { dbEnabled } from "@/lib/db-enabled";
import { callerKey, rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  path: z.string().startsWith("/").max(300),
  referrer: z.string().max(500).optional(),
  utmSource: z.string().max(60).optional(),
});

const BOTS = /bot|crawl|spider|slurp|headless|lighthouse|preview|monitor|curl|wget|python|axios/i;
const fallbackSalt = randomBytes(16).toString("hex");

function externalHost(referrer: string | undefined, ownHost: string | null): string | undefined {
  if (!referrer) return undefined;
  try {
    const { host } = new URL(referrer);
    return host && host !== ownHost ? host.replace(/^www\./, "") : undefined;
  } catch {
    return undefined;
  }
}

/** First-party page-view counter. No cookies; the IP is hashed with the date and dropped. */
export async function POST(request: NextRequest) {
  const ignored = new NextResponse(null, { status: 204 });
  const ua = request.headers.get("user-agent") ?? "";
  if (!dbEnabled() || !ua || BOTS.test(ua)) return ignored;
  if (!rateLimit(callerKey(request, "track"), { max: 120, windowMs: 60_000 }).ok) return ignored;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const path = parsed.data.path.split(/[?#]/)[0] ?? "/";
  if (path.startsWith("/admin")) return ignored;

  const salt = process.env.PAYLOAD_SECRET || fallbackSalt;
  const visitor = createHash("sha256")
    .update(`${tbilisiDate()}|${salt}|${callerKey(request, "")}|${ua}`)
    .digest("hex")
    .slice(0, 24);
  try {
    const [{ db }, { pageViews }] = await Promise.all([import("@/db/client"), import("@/db/schema")]);
    await db.insert(pageViews).values({
      // A booking reference is personal: count the page, not whose it was.
      path: path.replace(/\/confirmation\/.+$/, "/confirmation"),
      locale: /^\/(ru|ka)(\/|$)/.exec(path)?.[1] ?? "en",
      referrerHost: externalHost(parsed.data.referrer, request.headers.get("host")),
      utmSource: parsed.data.utmSource,
      device: /mobi|android|iphone/i.test(ua) ? "mobile" : "desktop",
      visitor,
    });
  } catch (err) {
    console.error("[track] insert failed", err);
  }
  return ignored;
}
