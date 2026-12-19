"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";

/**
 * Live Tbilisi (Asia/Tbilisi) clock. Renders "—:—" on the server so
 * hydration matches, then swaps to the real value and updates every
 * 30 seconds. Uses tabular numerals so digits don't jitter.
 */
const city: Record<string, string> = { en: "Tbilisi", ru: "Тбилиси", ka: "თბილისი" };

export function TbilisiTime({ className }: { className?: string }) {
  const locale = useLocale();
  const [time, setTime] = useState<string>("--:--");

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTime(
        new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Tbilisi",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(now),
      );
    };
    update();
    const id = window.setInterval(update, 30_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span suppressHydrationWarning className={className}>
      <span className="tabular text-snow">{time}</span>
      <span className="ml-1.5 text-white/70">{city[locale]}</span>
    </span>
  );
}
