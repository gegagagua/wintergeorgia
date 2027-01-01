import { Button } from "@/components/ui/button";
import { MINIMUM_REVIEWS_FOR_AGGREGATE } from "@/config/reviews";
import { loadReviews } from "@/lib/content";
import { dbEnabled } from "@/lib/db-enabled";
import { addReview, deleteReview } from "../content-actions";
import { Flash, NoDatabase, Page, Panel, SelectInput, TextArea, TextInput, type Notice } from "../ui";

export const dynamic = "force-dynamic";

export default async function ReviewsAdmin({ searchParams }: { searchParams: Promise<Notice> }) {
  const notice = await searchParams;
  const reviews = dbEnabled() ? await loadReviews() : null;
  return (
    <Page
      title="შეფასებები"
      intro={`დაამატეთ მხოლოდ ნამდვილი სტუმრის სიტყვები. თითო შეფასებას ჯავშნის ნომერი სჭირდება. მთავარ გვერდზე ბოლო ხუთი ჩანს, საშუალო ქულა კი ${MINIMUM_REVIEWS_FOR_AGGREGATE} შეფასებიდან.`}
    >
      <Flash {...notice} />
      {reviews === null ? (
        <NoDatabase />
      ) : (
        <>
          <Panel title="ახალი შეფასება">
            <form action={addReview} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <TextInput label="ჯავშნის ნომერი" name="bookingRef" required />
                <SelectInput label="ქულა" name="rating" defaultValue="5">
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </SelectInput>
                <TextInput label="სტუმრის სახელი" name="authorFirstName" required maxLength={60} />
                <TextInput label="ქვეყანა ან ქალაქი" name="authorOrigin" maxLength={60} />
                <SelectInput label="რა ენაზე წერს" name="locale" defaultValue="en">
                  <option value="en">ინგლისური</option>
                  <option value="ru">რუსული</option>
                  <option value="ka">ქართული</option>
                </SelectInput>
              </div>
              <TextArea label="ტექსტი, როგორც სტუმარმა დაწერა" name="body" required maxLength={1500} />
              <Button type="submit" size="sm">დამატება</Button>
            </form>
          </Panel>
          <Panel title={`საიტზეა: ${reviews.length}`}>
            <ul className="divide-y divide-line">
              {reviews.map((r) => (
                <li key={r.id} className="flex flex-wrap items-start justify-between gap-4 py-4">
                  <div className="max-w-2xl">
                    <p lang={r.locale}>{r.body}</p>
                    <p className="mt-1 text-small text-ink-muted">
                      {r.authorFirstName}
                      {r.authorOrigin ? `, ${r.authorOrigin}` : ""}. ქულა {r.rating}, ჯავშანი {r.bookingRef}
                    </p>
                  </div>
                  <form action={deleteReview}>
                    <input type="hidden" name="id" value={r.id} />
                    <Button type="submit" size="sm" variant="outline">წაშლა</Button>
                  </form>
                </li>
              ))}
            </ul>
          </Panel>
        </>
      )}
    </Page>
  );
}
