import { Mail, MessageCircle, Phone } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { company } from "@/config/company";
import { getContacts } from "@/lib/content";
import type { Locale } from "@/i18n/routing";

/** How to reach a person, next to every booking. Hidden until a contact is saved in the admin. */
export async function ContactBlock({ locale }: { locale: Locale }) {
  const [c, t] = await Promise.all([getContacts(), getTranslations("contact")]);
  const rows = [
    c.phone ? { Icon: Phone, label: t("phone"), text: c.phone, href: `tel:${c.phone.replace(/[^+\d]/g, "")}` } : null,
    c.whatsapp ? { Icon: MessageCircle, label: "WhatsApp", text: c.whatsapp, href: `https://wa.me/${c.whatsapp.replace(/\D/g, "")}` } : null,
    c.email ? { Icon: Mail, label: t("email"), text: c.email, href: `mailto:${c.email}` } : null,
  ].filter((r) => r !== null);
  if (rows.length === 0) return null;
  return (
    <section className="rounded-lg border border-line bg-surface p-5">
      <h2 className="font-serif text-[20px] leading-[28px]">{t("title")}</h2>
      <ul className="mt-2">
        {rows.map(({ Icon, label, text, href }) => (
          <li key={label}>
            <a href={href} className="flex min-h-[44px] items-center gap-3 py-1 hover:text-primary">
              <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-link" strokeWidth={1.75} />
              <span className="text-small text-ink-muted">{label}</span>
              <span className="tabular ml-auto break-all text-right">{text}</span>
            </a>
          </li>
        ))}
      </ul>
      {company.contacts.hours ? <p className="mt-2 text-small text-ink-muted">{company.contacts.hours[locale]}</p> : null}
    </section>
  );
}
