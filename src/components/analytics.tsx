import Script from "next/script";

/**
 * Site analytics, each part off unless its variable is set at build time.
 * - Google Analytics 4: NEXT_PUBLIC_GA_ID. Loaded last, so it does not slow the page.
 * - Plausible (cookieless): NEXT_PUBLIC_PLAUSIBLE_DOMAIN.
 */
export function Analytics() {
  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  const domain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
  return (
    <>
      {gaId && /^G-[A-Z0-9]+$/.test(gaId) ? (
        <>
          <Script id="ga-init" strategy="lazyOnload">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","${gaId}");`}
          </Script>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="lazyOnload" />
        </>
      ) : null}
      {domain ? (
        <Script
          defer
          data-domain={domain}
          src="https://plausible.io/js/script.outbound-links.js"
          strategy="afterInteractive"
        />
      ) : null}
    </>
  );
}
