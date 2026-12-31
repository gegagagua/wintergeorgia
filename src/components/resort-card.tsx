import type { ReactNode } from "react";
import { Photo } from "@/components/photo";
import type { ResortSlug } from "@/content/types";
import { Link } from "@/i18n/navigation";
import { resortImages } from "@/lib/images";

/** Tall resort photo with a name plate in front; leans inside a Slider or TiltGrid. */
export function ResortCard({
  slug,
  href,
  name,
  children,
  pan = "x",
}: {
  slug: ResortSlug;
  href: string;
  name: ReactNode;
  children?: ReactNode;
  /** Direction the photo shifts: sideways in a slider, up and down in a grid. */
  pan?: "x" | "y";
}) {
  return (
    <Link href={href as never} data-tilt className="group relative flex h-full flex-col">
      <span className={`${pan === "x" ? "gw-pan-x h-[380px] md:h-[440px]" : "gw-pan-y h-[260px] md:h-[320px]"} relative block overflow-hidden rounded-lg bg-glacier`}>
        <Photo src={resortImages[slug].src} alt={resortImages[slug].alt} fill quality={60} sizes="(max-width: 768px) 110vw, 660px" className="object-cover" />
      </span>
      <span data-near className="relative mx-4 -mt-[56px] block flex-1 rounded-md border border-line bg-surface p-4 text-ink">
        <span className="block font-serif text-[24px] font-semibold leading-[32px] group-hover:text-primary">{name}</span>
        {children}
      </span>
    </Link>
  );
}
