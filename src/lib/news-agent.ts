import type Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";

/**
 * Looks for one real piece of news about the winter resorts and drafts it in
 * three languages, with a script for a short video. It never publishes: the
 * draft waits in /admin/news until the owner approves it.
 */

const MODEL = "claude-opus-5-5";

const i18n = (max: number) =>
  z.object({ en: z.string().min(1).max(max), ru: z.string().min(1).max(max), ka: z.string().min(1).max(max) });

export const draftSchema = z.object({
  title: i18n(140),
  excerpt: i18n(300),
  body: i18n(6000),
  category: z.enum(["news", "price", "infrastructure", "event", "guide"]),
  resort: z.enum(["gudauri", "bakuriani", "kazbegi"]),
  sourceUrl: z.url({ protocol: /^https?$/ }),
  sourceName: z.string().min(1).max(120),
  videoScript: z.string().max(4000),
});
export type Draft = z.infer<typeof draftSchema>;

const text = (description: string) => ({
  type: "object",
  description,
  properties: { en: { type: "string" }, ru: { type: "string" }, ka: { type: "string" } },
  required: ["en", "ru", "ka"],
  additionalProperties: false,
});

const tools: Anthropic.Beta.BetaToolUnion[] = [
  { type: "web_search_20260318", name: "web_search", max_uses: 6, allowed_callers: ["direct"] },
  {
    name: "save_draft",
    description: "Save the finished news draft for the site owner to review. Call it once.",
    strict: true,
    input_schema: {
      type: "object",
      properties: {
        title: text("Plain headline, under 90 characters"),
        excerpt: text("One or two sentences, under 200 characters"),
        body: text("Two to five short paragraphs separated by a blank line, no markdown"),
        category: { type: "string", enum: ["news", "price", "infrastructure", "event", "guide"] },
        resort: { type: "string", enum: ["gudauri", "bakuriani", "kazbegi"] },
        sourceUrl: { type: "string", description: "The page from your search results that the facts come from" },
        sourceName: { type: "string", description: "Name of that publication or organisation" },
        videoScript: {
          type: "string",
          description:
            "Georgian script for a 30 to 45 second video about the same news: a title, a description for YouTube, then numbered shots with the narration for each",
        },
      },
      required: ["title", "excerpt", "body", "category", "resort", "sourceUrl", "sourceName", "videoScript"],
      additionalProperties: false,
    },
  },
];

const SYSTEM = `You write the news section of georgiawinter, a site that sells transfers to ski resorts in Georgia (the country). Readers are people planning a winter trip to Gudauri, Bakuriani or Kazbegi.

Search the web for one recent, real development that matters to them: lift and slope openings, pass prices, roads, competitions and festivals, or new infrastructure. Prefer official resort, government and established news sources, and prefer Georgian-language ones where they exist.

Every fact must come from a page in your search results. Leave out anything you could not confirm, and write dates in full. Do not say that a road or a lift is open or closed right now, because the article stays online after that changes. Do not promise anything on behalf of georgiawinter. Write in your own words, with no sentence copied from the source.

Write each language as a native journalist would, not as a translation. Keep it calm and concrete, without advertising language.

When the draft is ready, call save_draft. If you find nothing recent that you can confirm, do not call it: reply with one sentence saying so.`;

type Client = Pick<Anthropic, "beta">;
export type AgentResult = { ok: true; draft: Draft } | { ok: false; reason: "nothing" | "refused" | "invalid" };

export async function draftNews(
  client: Client,
  input: { today: string; focus: string; covered: string[] },
): Promise<AgentResult> {
  const messages: Anthropic.Beta.BetaMessageParam[] = [
    {
      role: "user",
      content: `Today is ${input.today}. Today's resort is ${input.focus}; choose another of the three if there is nothing new about it.\n\nAlready covered, so pick something else:\n${input.covered.map((t) => `- ${t}`).join("\n") || "- nothing yet"}`,
    },
  ];
  const found = new Set<string>();

  // A long search can pause; the same conversation is then sent back to go on.
  for (let turn = 0; turn < 4; turn++) {
    const res = await client.beta.messages
      .stream({
        model: MODEL,
        max_tokens: 32_000,
        output_config: { effort: "medium" },
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        system: SYSTEM,
        tools,
        messages,
      })
      .finalMessage();

    for (const block of res.content) {
      if (block.type === "web_search_tool_result" && Array.isArray(block.content)) {
        for (const r of block.content) found.add(r.url);
      }
    }
    if (res.stop_reason === "refusal") return { ok: false, reason: "refused" };
    if (res.stop_reason === "pause_turn") {
      messages.push({ role: "assistant", content: res.content });
      continue;
    }
    const call = res.content.find((b) => b.type === "tool_use" && b.name === "save_draft");
    if (!call || call.type !== "tool_use") return { ok: false, reason: "nothing" };
    if (res.stop_reason !== "tool_use") return { ok: false, reason: "invalid" };
    const parsed = draftSchema.safeParse(call.input);
    // The source has to be a page it really saw, not one it remembered.
    if (!parsed.success || !found.has(parsed.data.sourceUrl)) return { ok: false, reason: "invalid" };
    return { ok: true, draft: parsed.data };
  }
  return { ok: false, reason: "nothing" };
}
