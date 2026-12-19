import { describe, expect, it, vi } from "vitest";
import { draftNews } from "./news-agent";
import { youtubeId } from "./youtube";

const url = "https://example.com/gudauri";
const t = { en: "a", ru: "b", ka: "c" };
const draft = { title: t, excerpt: t, body: t, category: "news", resort: "gudauri", sourceUrl: url, sourceName: "Example", videoScript: "…" };
const search = { type: "web_search_tool_result", content: [{ type: "web_search_result", url }] };
const save = (input: object) => ({ type: "tool_use", name: "save_draft", id: "1", input });

function run(...replies: { stop_reason: string; content: object[] }[]) {
  const stream = vi.fn((_: { messages: unknown[] }) => ({ finalMessage: async () => replies.shift() }));
  const client = { beta: { messages: { stream } } } as unknown as Parameters<typeof draftNews>[0];
  return { stream, result: draftNews(client, { today: "2026-12-20", focus: "Gudauri", covered: [] }) };
}

describe("news agent", () => {
  it("returns a draft whose source was in the search results", async () => {
    const { result } = run({ stop_reason: "tool_use", content: [search, save(draft)] });
    expect(await result).toEqual({ ok: true, draft });
  });
  it("carries on after a pause and remembers earlier results", async () => {
    const { result, stream } = run({ stop_reason: "pause_turn", content: [search] }, { stop_reason: "tool_use", content: [save(draft)] });
    expect((await result).ok).toBe(true);
    expect(stream).toHaveBeenCalledTimes(2);
  });
  it("rejects a source it never opened", async () => {
    const { result } = run({ stop_reason: "tool_use", content: [search, save({ ...draft, sourceUrl: "https://made.up/x" })] });
    expect(await result).toEqual({ ok: false, reason: "invalid" });
  });
  it("rejects cut-off drafts, refusals and empty days", async () => {
    expect(await run({ stop_reason: "max_tokens", content: [search, save({})] }).result).toEqual({ ok: false, reason: "invalid" });
    expect(await run({ stop_reason: "refusal", content: [] }).result).toEqual({ ok: false, reason: "refused" });
    expect(await run({ stop_reason: "end_turn", content: [{ type: "text", text: "Nothing new." }] }).result).toEqual({ ok: false, reason: "nothing" });
  });
});

describe("youtubeId", () => {
  it.each([
    ["https://www.youtube.com/watch?v=abcdefghijk&t=3", "abcdefghijk"],
    ["https://youtu.be/abcdefghijk", "abcdefghijk"],
    ["https://youtube.com/shorts/abcdefghijk", "abcdefghijk"],
    ["abcdefghijk", "abcdefghijk"],
    ["https://evil.example/watch?v=abcdefghijk", null],
    ["nonsense", null],
  ])("%s", (input, id) => expect(youtubeId(input)).toBe(id));
});
