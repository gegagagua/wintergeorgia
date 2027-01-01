import Script from "next/script";

const gaId = /^G-[A-Z0-9]+$/.exec(process.env.NEXT_PUBLIC_GA_ID ?? "")?.[0];

/**
 * Goes in <head>: queues events from the first click on, before Google's file
 * has loaded. A booking page's address opens the booking, so it is cut short.
 */
export const gaInitScript = gaId
  ? `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","${gaId}",/\\/transfers\\/confirmation\\//.test(location.pathname)?{page_location:location.origin+location.pathname.replace(/(confirmation)\\/.*/,"$1")}:{});`
  : null;

/**
 * Site analytics, each part off unless its variable is set at build time.
 * - Google Analytics 4: NEXT_PUBLIC_GA_ID. Loaded last, so it does not slow the page.
 * - Plausible (cookieless): NEXT_PUBLIC_PLAUSIBLE_DOMAIN.
 */
export function Analytics() {
  const domain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
  return (
    <>
      {gaId ? (
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="lazyOnload" />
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
