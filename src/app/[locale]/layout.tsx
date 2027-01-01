import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Analytics, gaInitScript } from "@/components/analytics";
import { AttributionCapture } from "@/components/attribution-capture";
import { ClickTracker } from "@/components/click-tracker";
import { PageViewBeacon } from "@/components/page-view-beacon";
import { HeaderScroll } from "@/components/header-scroll";
import { SoftNavigation } from "@/components/soft-navigation";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { MessengerButton } from "@/components/messenger-button";
import { themeInitScript } from "@/lib/theme-script";
import { organizationLd, webSiteLd, localBusinessLd } from "@/lib/jsonld";
import { company } from "@/config/company";
import { addressIn, getContacts, getReviews } from "@/lib/content";
import { aggregateRating } from "@/config/reviews";
import { georgianFonts, cyrillicFonts, sans, serif } from "@/lib/fonts";
import { pagePhoto } from "@/lib/images";
import { OG_LOCALE } from "@/lib/metadata";
import { siteUrl } from "@/lib/site";
import { routing, isRtl, type Locale } from "@/i18n/routing";
import "../globals.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "site" });
  const path = locale === routing.defaultLocale ? "/" : `/${locale}`;
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: t("name"), template: `%s — ${t("name")}` },
    description: t("tagline"),
    applicationName: "georgiawinter",
    alternates: {
      canonical: path,
      languages: Object.fromEntries([
        ...routing.locales.map((l) => [l, l === routing.defaultLocale ? "/" : `/${l}`]),
        ["x-default", "/"],
      ]) as Record<string, string>,
    },
    openGraph: {
      title: t("name"),
      description: t("tagline"),
      url: path,
      siteName: "georgiawinter",
      locale: OG_LOCALE[locale as Locale],
      alternateLocale: routing.locales.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      type: "website",
      images: [pagePhoto("/")],
    },
    twitter: {
      card: "summary_large_image",
      title: t("name"),
      description: t("tagline"),
      images: [pagePhoto("/")],
    },
    verification: {
      google: process.env.GOOGLE_SITE_VERIFICATION,
      yandex: process.env.YANDEX_VERIFICATION,
      ...(process.env.BING_SITE_VERIFICATION ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } } : {}),
    },
    icons: {
      icon: [
        { url: "/favicon.svg", type: "image/svg+xml" },
        { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
      ],
      apple: "/apple-touch-icon.png",
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!(routing.locales as readonly string[]).includes(locale)) {
    notFound();
  }
  const typedLocale = locale as Locale;
  setRequestLocale(typedLocale);
  const [messages, contacts, reviews] = await Promise.all([getMessages(), getContacts(), getReviews()]);
  // Only what client components read; everything else stays on the server.
  const { nav, quickBook, subscribe, theme, forms, pages, locale: localeNames } = messages;
  const clientPages = { errorTitle: pages.errorTitle, errorBody: pages.errorBody, retry: pages.retry, home: pages.home };

  return (
    <html
      lang={typedLocale}
      dir={isRtl(typedLocale) ? "rtl" : "ltr"}
      suppressHydrationWarning
      className={`${sans.variable} ${serif.variable}`}
    >
      <head>
        {(typedLocale === "ka" ? georgianFonts : typedLocale === "ru" ? cyrillicFonts : []).map((href) => (
          <link key={href} rel="preload" href={href} as="font" type="font/woff2" crossOrigin="anonymous" />
        ))}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {gaInitScript ? <script dangerouslySetInnerHTML={{ __html: gaInitScript }} /> : null}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              organizationLd([contacts.facebook, contacts.instagram, contacts.youtube]),
              webSiteLd(typedLocale),
              localBusinessLd({
                locale: typedLocale,
                name: company.tradingName,
                phone: contacts.phone ?? null,
                email: contacts.email ?? null,
                streetAddress: addressIn(contacts, typedLocale) ?? null,
                addressLocality: "Tbilisi",
                countryCode: "GE",
                priceRange: "$$",
                aggregate: aggregateRating(reviews),
              }),
            ]),
          }}
        />
      </head>
      <body className="bg-bg text-ink antialiased">
        <NextIntlClientProvider messages={{ nav, quickBook, subscribe, theme, forms, pages: clientPages, locale: localeNames }}>
            <div className="flex min-h-screen flex-col">
              <a
                href="#main"
                className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-accent focus:px-3 focus:py-2 focus:text-night"
              >
                {messages.nav.skip}
              </a>
              <Header />
              <main id="main" className="flex-1">
                {children}
              </main>
              <Footer />
            </div>
            <MessengerButton page={contacts.messenger} />
            <Analytics />
            <AttributionCapture />
            <PageViewBeacon />
            <ClickTracker />
            <SoftNavigation />
            <HeaderScroll />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
