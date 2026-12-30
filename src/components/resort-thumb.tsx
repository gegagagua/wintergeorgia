import { Photo } from "@/components/photo";
import type { ResortSlug } from "@/content/types";
import { resortImages } from "@/lib/images";

export function ResortThumb({ slug }: { slug: ResortSlug }) {
  const img = resortImages[slug];
  return (
    <div className="gw-pan-y relative aspect-[4/3] overflow-hidden rounded-md bg-glacier">
      <Photo
        src={img.src}
        alt={img.alt}
        fill
        quality={60}
        sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 380px"
        className="object-cover"
      />
    </div>
  );
}
