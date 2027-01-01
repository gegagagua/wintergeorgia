import { usd } from "@/lib/money";
import { getTranslations } from "next-intl/server";
import { Photo } from "@/components/photo";
import { LinkButton } from "@/components/ui/button";
import type { Resort, Route } from "@/content/types";
import type { Locale } from "@/i18n/routing";
import { routeImages } from "@/lib/images";
import { routeFromPrice } from "@/lib/route-pricing";

/** Booking card that stays beside a long text while it scrolls. */
export async function TripCard({ route, resort, locale }: { route?: Route; resort?: Pick<Resort, "slug" | "name">; locale: Locale }) {
  const [t, th, tr] = await Promise.all([getTranslations("pages"), getTranslations("home"), getTranslations("route")]);
  const from = route ? routeFromPrice(route) : null;
  return (
    <aside className="overflow-hidden rounded-lg border border-line bg-surface lg:sticky lg:top-[96px]">
      <div className="gw-pan-y relative h-[180px] overflow-hidden bg-glacier">
        <Photo src={route ? routeImages[route.slug].src : "/terrain/gudauri-d.webp"} alt="" fill quality={60} sizes="(max-width: 1024px) 110vw, 440px" className="object-cover" />
      </div>
      <div className="p-5">
        <h2 className="font-serif text-[22px] leading-[30px]">{route ? `${route.from[locale]} → ${route.to[locale]}` : t("ctaTitle")}</h2>
        {from ? (
          <p className="tabular mt-2 text-[17px]">
            {usd(from.priceUsd)} <span className="text-small text-ink-muted">{from.perSeat ? tr("perSeat") : th("perVehicle")}</span>
          </p>
        ) : null}
        <p className="mt-2 text-small text-ink-muted">{t("ctaBody")}</p>
        <div className="mt-5 grid gap-2">
          <LinkButton href={(route ? `/transfers/${route.slug}` : "/transfers") as never} variant="cta">{th("ctaBook")}</LinkButton>
          {resort ? <LinkButton href={`/resorts/${resort.slug}` as never} variant="outline">{resort.name[locale]}</LinkButton> : null}
        </div>
      </div>
    </aside>
  );
}
