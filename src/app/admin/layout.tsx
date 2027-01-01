import type { Metadata } from "next";
import Link from "next/link";
import { sans, serif } from "@/lib/fonts";
import "../globals.css";

export const metadata: Metadata = {
  title: "ადმინი · georgiawinter",
  robots: { index: false, follow: false },
};

const NAV = [
  ["/admin", "სტატისტიკა"],
  ["/admin/bookings", "ჯავშნები"],
  ["/admin/routes", "როუტები და ფასები"],
  ["/admin/vehicles", "მანქანები"],
  ["/admin/road-status", "გზები და თოვლი"],
  ["/admin/resorts", "კურორტები"],
  ["/admin/prices", "აბონემენტის ფასები"],
  ["/admin/events", "ღონისძიებები"],
  ["/admin/places", "ადგილები"],
  ["/admin/webcams", "კამერები"],
  ["/admin/news", "სიახლეები და ვიდეო"],
  ["/admin/reviews", "შეფასებები"],
  ["/admin/settings", "კომპანია და კონტაქტები"],
  ["/admin/channels", "არხები"],
] as const;

/**
 * Admin lives outside the [locale] segment and is Georgian-only, for the owner.
 * Access is checked in middleware and again in every server action.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ka" className={`${sans.variable} ${serif.variable}`}>
      <body className="bg-bg text-ink antialiased">
        <div className="flex min-h-screen flex-col">
          <header className="border-b border-line bg-surface">
            <div className="site-container flex flex-wrap items-center justify-between gap-x-6">
              <nav aria-label="ადმინი" className="flex flex-wrap gap-x-5 text-small">
                {NAV.map(([href, label]) => (
                  <Link key={href} href={href as never} className="inline-flex min-h-11 items-center hover:text-primary">
                    {label}
                  </Link>
                ))}
              </nav>
              <Link href={"/ka" as never} className="inline-flex min-h-11 items-center text-small text-ink-muted hover:text-primary">
                საიტზე დაბრუნება
              </Link>
            </div>
          </header>
          <main className="flex-1">{children}</main>
        </div>
      </body>
    </html>
  );
}
