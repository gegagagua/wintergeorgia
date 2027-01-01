"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

const EVERY_MS = 4000;
const TRIES = 30;

/** Re-reads the page while the payment confirmation is on its way. */
export function PaymentRefresh() {
  const router = useRouter();
  useEffect(() => {
    let left = TRIES;
    const timer = setInterval(() => {
      if (left-- <= 0) return clearInterval(timer);
      if (document.visibilityState === "visible") router.refresh();
    }, EVERY_MS);
    return () => clearInterval(timer);
  }, [router]);
  return null;
}
