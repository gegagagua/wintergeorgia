import { Button } from "@/components/ui/button";
import { loadContacts } from "@/lib/content";
import { dbEnabled } from "@/lib/db-enabled";
import { saveContacts } from "../content-actions";
import { Flash, NoDatabase, Page, Panel, TextInput, type Notice } from "../ui";

export const dynamic = "force-dynamic";

export default async function SettingsAdmin({ searchParams }: { searchParams: Promise<Notice> }) {
  const notice = await searchParams;
  const c = dbEnabled() ? await loadContacts() : null;
  return (
    <Page title="კომპანია და კონტაქტები" intro="შევსებული ველი საიტის ბოლოში, „ჩვენ შესახებ“ გვერდზე, დაჯავშნის გვერდებსა და Google-ის მონაცემებში გამოჩნდება. ცარიელი არსად ჩანს.">
      <Flash {...notice} />
      {c === null ? (
        <NoDatabase />
      ) : (
        <Panel>
          <form action={saveContacts} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <TextInput label="იურიდიული სახელი" name="legalName" placeholder="შპს …" defaultValue={c.legalName ?? ""} />
              <TextInput label="საიდენტიფიკაციო კოდი" name="idNumber" inputMode="numeric" defaultValue={c.idNumber ?? ""} />
              <TextInput label="მისამართი ქართულად" name="address_ka" defaultValue={c.address_ka ?? ""} />
              <TextInput label="მისამართი ინგლისურად" name="address_en" defaultValue={c.address_en ?? ""} />
              <TextInput label="მისამართი რუსულად" name="address_ru" defaultValue={c.address_ru ?? ""} />
              <TextInput label="ტელეფონი" name="phone" type="tel" placeholder="+995 5XX XX XX XX" defaultValue={c.phone ?? ""} />
              <TextInput label="WhatsApp-ის ნომერი" name="whatsapp" type="tel" defaultValue={c.whatsapp ?? ""} />
              <TextInput label="ელფოსტა" name="email" type="email" defaultValue={c.email ?? ""} />
              <TextInput label="Messenger: Facebook გვერდის სახელი ან ID" name="messenger" defaultValue={c.messenger ?? ""} />
              <TextInput label="Facebook გვერდის ბმული" name="facebook" type="url" defaultValue={c.facebook ?? ""} />
              <TextInput label="Instagram-ის ბმული" name="instagram" type="url" defaultValue={c.instagram ?? ""} />
              <TextInput label="YouTube არხის ბმული" name="youtube" type="url" defaultValue={c.youtube ?? ""} />
            </div>
            <Button type="submit" size="sm">შენახვა</Button>
          </form>
        </Panel>
      )}
    </Page>
  );
}
