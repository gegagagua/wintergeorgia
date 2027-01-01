import { getArticles } from "@/lib/news";
import { getResorts } from "@/lib/content";
import { getRoutes } from "@/lib/catalog";
import { routeFromPrice } from "@/lib/route-pricing";
import { localeUrl } from "@/lib/site";

export const revalidate = 3600;

/** Plain-text index for AI assistants, built from the same data as the pages. */
export async function GET() {
  const url = (path: string) => localeUrl("en", path);
  const routes = (await getRoutes()).map((r) => {
    const from = routeFromPrice(r);
    const price = from ? `, from $${from.priceUsd} per ${from.perSeat ? "seat" : "vehicle"}` : "";
    return `- [${r.from.en} to ${r.to.en}](${url(`/transfers/${r.slug}`)}): ${r.distanceKm} km, about ${r.durationMin} minutes${price}`;
  });
  const body = `# georgiawinter

> Transfers to the ski resorts of Georgia (the country), with road status, weather and resort guides. Available in English, Russian (/ru) and Georgian (/ka).

Transfer prices are in US dollars (USD) and are fixed when you book. Lift pass, rental and event prices are in Georgian lari (GEL).

## Transfers
${routes.join("\n")}

## Resorts
${(await getResorts()).map((r) => `- [${r.name.en}](${url(`/resorts/${r.slug}`)}): ${r.altMinM}-${r.altMaxM} m, ${r.region}`).join("\n")}

## Current conditions
- [Road status](${url("/road-status")}): confirmed by our staff, removed after 12 hours
- [Snow and weather](${url("/snow-report")}): forecast from MET Norway
- [Conditions as JSON](${url("/api/conditions")})

## Answers
${(await getArticles())
  .filter((a) => a.template === "qa")
  .map((a) => `- [${a.title.en}](${url(`/answers/${a.slug}`)})`)
  .join("\n")}
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
