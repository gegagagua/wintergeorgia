import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EventSubmissionForm } from "@/components/event-submission-form";
import { pageMetadata } from "@/lib/metadata";
import { PageHero } from "@/components/page-hero";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const l = locale as Locale;
  return pageMetadata({
    locale: l,
    path: "/events/submit",
    title: "Submit an event",
    description: "Organisers, submit your event for the georgiawinter calendar. Moderation within 24 hours.",
    index: false,
  });
}

export default async function SubmitEvent({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("pages");

  return (
    <>
      <PageHero view="hatsvali" locale={locale as Locale} crumbs={[ { name: "Home", path: "/" }, { name: "Events", path: "/events" }, { name: "Submit" }, ]} title={t("submitTitle")}>
        <p>{t("submitBody")}</p>
      </PageHero>
      <div className="site-container py-10 md:py-12">
      <div className="max-w-2xl">

        <EventSubmissionForm />
      </div>
      </div>
    </>
  );
}
