import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { LogoLockup } from "./logo";
import { LanguageLinks } from "./language-links";
import { getRoutes } from "@/lib/catalog";
import { resorts } from "@/content/resorts";
import { addressIn, getContacts } from "@/lib/content";

export async function Footer() {
  const t = await getTranslations("footer");
  const tl = await getTranslations("locale");
  const tc = await getTranslations("conditions");
  const tk = await getTranslations("contact");
  const l = (await getLocale()) as Locale;
  // All routes, not just a hand-picked 5. Keeps every booking page one click from any page.
  const [routes, contacts] = await Promise.all([getRoutes(), getContacts()]);
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-night text-snow" role="contentinfo">
      <div className="site-container grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <LogoLockup className="text-snow" />
          <p className="mt-4 max-w-sm text-small text-white/70">
            {t("tagline")}
          </p>
          {contacts.legalName ? (
            <address className="mt-4 text-small not-italic text-white/75">
              <span className="block">{contacts.legalName}</span>
              {contacts.idNumber ? <span className="tabular block">{tk("idNumber", { n: contacts.idNumber })}</span> : null}
              {addressIn(contacts, l) ? <span className="block">{addressIn(contacts, l)}</span> : null}
            </address>
          ) : null}
          <ul className="mt-4 text-small text-white/75">
            {contacts.phone ? (
              <li><a href={`tel:${contacts.phone.replace(/\s+/g, "")}`} className="inline-block py-1 tabular hover:text-snow">{contacts.phone}</a></li>
            ) : null}
            {contacts.whatsapp ? (
              <li><a href={`https://wa.me/${contacts.whatsapp.replace(/\D/g, "")}`} className="inline-block py-1 hover:text-snow">WhatsApp</a></li>
            ) : null}
            {contacts.email ? (
              <li><a href={`mailto:${contacts.email}`} className="inline-block py-1 hover:text-snow">{contacts.email}</a></li>
            ) : null}
            {contacts.facebook ? <li><a href={contacts.facebook} className="inline-block py-1 hover:text-snow">Facebook</a></li> : null}
            {contacts.instagram ? <li><a href={contacts.instagram} className="inline-block py-1 hover:text-snow">Instagram</a></li> : null}
            {contacts.youtube ? <li><a href={contacts.youtube} className="inline-block py-1 hover:text-snow">YouTube</a></li> : null}
          </ul>
        </div>
        <FooterColumn title={t("routes")}>
          {routes.map((r) => (
            <FooterLink key={r.slug} href={`/transfers/${r.slug}`}>
              {r.from[l]} → {r.to[l]}
            </FooterLink>
          ))}
        </FooterColumn>
        <FooterColumn title={t("resorts")}>
          {resorts.map((r) => (
            <FooterLink key={r.slug} href={`/resorts/${r.slug}`}>
              {r.name[l]}
            </FooterLink>
          ))}
          <FooterLink href="/road-status">{tc("road")}</FooterLink>
          <FooterLink href="/snow-report">{tc("snow")}</FooterLink>
          <FooterLink href="/prices">{t("prices")}</FooterLink>
          <FooterLink href="/webcams">{t("webcams")}</FooterLink>
        </FooterColumn>
        <FooterColumn title={t("legal")}>
          <FooterLink href="/about">{t("about")}</FooterLink>
          <FooterLink href="/terms">{t("terms")}</FooterLink>
          <FooterLink href="/privacy">{t("privacy")}</FooterLink>
          <FooterLink href="/cancellation">{t("cancellation")}</FooterLink>
          <FooterLink href="/partners">{t("partners")}</FooterLink>
        </FooterColumn>
      </div>

      <div className="border-t border-white/10">
        <div className="site-container flex flex-col items-start justify-between gap-2 py-5 text-small text-white/70 md:flex-row md:items-center">
          <span>© {year} georgiawinter. {t("rights")} {t("relief")}</span>
          <LanguageLinks label={tl("switch")} />
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-3 font-sans text-small font-medium tracking-tight text-white/80">
        {title}
      </h3>
      <ul className="space-y-2 text-small">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href as never} className="text-white/75 hover:text-snow">
        {children}
      </Link>
    </li>
  );
}
