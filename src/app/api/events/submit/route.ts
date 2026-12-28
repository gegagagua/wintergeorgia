import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { dbEnabled } from "@/lib/db-enabled";
import { callerKey, rateLimit } from "@/lib/rate-limit";
import { eventSlug } from "@/lib/slug";

const schema = z.object({
  title: z.string().min(4).max(140),
  body: z.string().min(20).max(4000),
  resort: z.enum(["gudauri", "bakuriani", "tetnuldi", "hatsvali", "goderdzi", "kazbegi"]),
  category: z.enum(["party", "competition", "festival", "season-opening", "family"]),
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime().optional(),
  ticketUrl: z.url({ protocol: /^https?$/ }).optional(),
  ticketPriceGel: z.number().int().nonnegative().optional(),
  organiserName: z.string().min(2).max(120),
  organiserEmail: z.string().email(),
  organiserPhone: z.string().max(30).optional(),
});

/** Organiser submission: waits in /admin/events until the owner publishes it. */
export async function POST(request: NextRequest) {
  const limit = rateLimit(callerKey(request, "event_submit"), { max: 3, windowMs: 3_600_000 });
  if (!limit.ok) return NextResponse.json({ error: "rate_limited", resetInMs: limit.resetInMs }, { status: 429 });
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const unavailable = () => NextResponse.json({ error: "unavailable" }, { status: 503 });
  if (!dbEnabled()) return unavailable();
  const e = parsed.data;
  try {
    const [{ db }, schema, { eq }] = await Promise.all([
      import("@/db/client"),
      import("@/db/schema"),
      import("drizzle-orm"),
    ]);
    const [resort] = await db.select({ id: schema.resorts.id }).from(schema.resorts).where(eq(schema.resorts.slug, e.resort));
    await db.insert(schema.events).values({
      slug: eventSlug(e.title, e.startsAt.slice(0, 10)),
      resortId: resort?.id,
      titleI18n: { en: e.title },
      bodyI18n: { en: e.body },
      category: e.category,
      startsAt: new Date(e.startsAt),
      endsAt: e.endsAt ? new Date(e.endsAt) : null,
      ticketUrl: e.ticketUrl,
      ticketPriceTetri: e.ticketPriceGel === undefined ? null : e.ticketPriceGel * 100,
      submittedBy: { name: e.organiserName, email: e.organiserEmail, phone: e.organiserPhone },
      status: "pending",
    });
  } catch (err) {
    console.error("[event-submission] not saved", err);
    return unavailable();
  }
  return NextResponse.json({ ok: true, message: "Received. We review every event before it appears on the site." });
}
