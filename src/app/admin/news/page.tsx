import { desc, ne } from "drizzle-orm";
import { Button } from "@/components/ui/button";
import { resorts } from "@/content/resorts";
import { dbEnabled } from "@/lib/db-enabled";
import { NEWS_CATEGORIES } from "@/lib/news";
import { categoryName } from "@/lib/section-names";
import { saveNews, writeDraft } from "../actions";
import { Flash, NoDatabase, Page, Panel, SelectInput, TextArea, TextInput, type Notice } from "../ui";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const LANGS = [["ka", "ქართული"], ["en", "ინგლისური"], ["ru", "რუსული"]] as const;

async function load() {
  const [{ db }, { newsPosts }] = await Promise.all([import("@/db/client"), import("@/db/schema")]);
  return db.select().from(newsPosts).where(ne(newsPosts.status, "hidden")).orderBy(desc(newsPosts.createdAt)).limit(60);
}
type Post = Awaited<ReturnType<typeof load>>[number];

export default async function NewsAdmin({ searchParams }: { searchParams: Promise<Notice> }) {
  const notice = await searchParams;
  const posts = dbEnabled() ? await load() : null;
  return (
    <Page title="სიახლეები და ვიდეო" intro="აგენტი ვებში ეძებს ახალ ამბავს გუდაურზე, ბაკურიანზე ან ყაზბეგზე და დრაფტს სამ ენაზე წერს. საიტზე მხოლოდ თქვენი გამოქვეყნების შემდეგ ჩნდება.">
      <Flash {...notice} />
      {posts === null ? (
        <NoDatabase />
      ) : (
        <>
          <Panel title="ახალი დრაფტი">
            <form action={writeDraft}>
              <p className="mb-4 max-w-2xl text-small text-ink-muted">
                მუშაობას რამდენიმე წუთი სჭირდება. ყოველი გაშვება Anthropic-ის ანგარიშიდან იხდის თანხას. გამოქვეყნებამდე წყარო გახსენით და ფაქტები შეადარეთ.
              </p>
              <Button type="submit" variant="cta" size="sm">დრაფტის დაწერა</Button>
            </form>
            <details className="mt-5 border-t border-line pt-4">
              <summary className="cursor-pointer text-small font-medium">სიახლის ხელით დამატება</summary>
              <PostForm />
            </details>
          </Panel>
          <Panel title="დრაფტები და გამოქვეყნებული">
            {posts.length === 0 ? <p className="text-small text-ink-muted">ჯერ არაფერია.</p> : null}
            {posts.map((p) => (
              <details key={p.id} className="border-t border-line py-3 first:border-t-0">
                <summary className="cursor-pointer">
                  {p.title.ka} <span className="text-small text-ink-muted">({p.status === "published" ? "გამოქვეყნებული" : "დრაფტი"})</span>
                </summary>
                <PostForm post={p} />
              </details>
            ))}
          </Panel>
        </>
      )}
    </Page>
  );
}

function PostForm({ post }: { post?: Post }) {
  return (
    <form action={saveNews} className="mt-4 space-y-4">
      {/* Not named "id": that would hide form.id, and React then loses which button was pressed. */}
      {post ? <input type="hidden" name="postId" value={post.id} /> : null}
      {post?.sourceUrl ? (
        <p className="text-small">
          წყარო: <a href={post.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-link underline">{post.sourceName ?? post.sourceUrl}</a>
        </p>
      ) : null}
      {LANGS.map(([l, name]) => (
        <fieldset key={l} className="space-y-3 rounded-md border border-line p-4">
          <legend className="px-1 text-small font-medium">{name}</legend>
          <TextInput label="სათაური" name={`title_${l}`} defaultValue={post?.title[l]} maxLength={140} required />
          <TextArea label="მოკლედ" name={`excerpt_${l}`} rows={2} defaultValue={post?.excerpt[l]} maxLength={300} required />
          <TextArea label="ტექსტი" name={`body_${l}`} rows={7} defaultValue={post?.body[l]} maxLength={6000} required />
        </fieldset>
      ))}
      <div className="grid gap-3 sm:grid-cols-2">
        <SelectInput label="კურორტი" name="resort" defaultValue={post?.resort ?? "gudauri"}>
          {resorts.map((r) => <option key={r.slug} value={r.slug}>{r.name.ka}</option>)}
        </SelectInput>
        <SelectInput label="კატეგორია" name="category" defaultValue={post?.category ?? "news"}>
          {NEWS_CATEGORIES.map((c) => <option key={c} value={c}>{categoryName(c, "ka")}</option>)}
        </SelectInput>
        <TextInput label="წყაროს ბმული" name="sourceUrl" type="url" defaultValue={post?.sourceUrl ?? ""} />
        <TextInput label="წყაროს სახელი" name="sourceName" defaultValue={post?.sourceName ?? ""} maxLength={120} />
        <TextInput label="YouTube ვიდეოს ბმული" name="youtube" defaultValue={post?.youtubeId ?? ""} className="sm:col-span-2" />
      </div>
      <TextArea label="ვიდეოს სცენარი (საიტზე არ ჩანს)" name="videoScript" rows={6} defaultValue={post?.videoScript ?? ""} maxLength={4000} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" name="status" value="published" size="sm">{post?.status === "published" ? "შენახვა" : "გამოქვეყნება"}</Button>
        <Button type="submit" name="status" value="draft" size="sm" variant="outline">{post?.status === "published" ? "დრაფტად დაბრუნება" : "დრაფტად შენახვა"}</Button>
        {post ? <Button type="submit" name="status" value="hidden" size="sm" variant="ghost">სიიდან დამალვა</Button> : null}
      </div>
    </form>
  );
}
