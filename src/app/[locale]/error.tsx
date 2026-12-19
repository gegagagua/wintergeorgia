"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { LinkButton, Button } from "@/components/ui/button";

/**
 * Per-locale error boundary. Client component per Next 15 spec; reports the
 * error (Sentry-ready) then renders a professional retry surface.
 */
export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[client-error]", error);
  }, [error]);

  const t = useTranslations("pages");
  return (
    <div className="site-container py-16 text-center">
      <h1 className="font-serif text-[32px] leading-[40px] md:text-[40px] md:leading-[48px]">{t("errorTitle")}</h1>
      <p className="mx-auto mt-4 max-w-xl text-ink-muted">{t("errorBody")}</p>
      <div className="mt-6 flex justify-center gap-3">
        <Button onClick={reset} variant="cta">{t("retry")}</Button>
        <LinkButton href="/" variant="outline">{t("home")}</LinkButton>
      </div>
      {error.digest ? <p className="mt-6 text-small text-ink-muted tabular">{error.digest}</p> : null}
    </div>
  );
}
