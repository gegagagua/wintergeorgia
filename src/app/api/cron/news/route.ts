import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { dbEnabled } from "@/lib/db-enabled";
import { createDraft } from "@/lib/news-draft";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const digest = (s: string) => createHash("sha256").update(s).digest();

/** Daily draft. Call with `Authorization: Bearer $CRON_SECRET`. Publishes nothing. */
export async function POST(request: Request) {
  const secret = process.env.CRON_SECRET;
  const given = request.headers.get("authorization") ?? "";
  if (!secret || !timingSafeEqual(digest(given), digest(`Bearer ${secret}`))) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  if (!dbEnabled()) return NextResponse.json({ ok: false, result: "database" }, { status: 503 });
  const result = await createDraft();
  return NextResponse.json({ ok: result === "saved" || result === "nothing", result });
}
