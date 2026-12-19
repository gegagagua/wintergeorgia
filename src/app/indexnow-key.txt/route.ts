/** Proves to IndexNow (Bing, Yandex) that this site owns INDEXNOW_KEY. */
export const dynamic = "force-dynamic";

export function GET() {
  const key = process.env.INDEXNOW_KEY;
  return key
    ? new Response(key, { headers: { "Content-Type": "text/plain; charset=utf-8" } })
    : new Response("Not found", { status: 404 });
}
