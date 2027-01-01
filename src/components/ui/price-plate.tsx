import { cx } from "@/lib/cx";
import { gel as lari, usd as dollars } from "@/lib/money";

const sizes = {
  sm: "text-small",
  md: "text-[19px] leading-[26px]",
  lg: "text-[26px] leading-[34px]",
} as const;

export type Size = keyof typeof sizes;

/** Transfers are in dollars; lift passes, rental and events stay in lari. */
export type Amount = { usd: number; gel?: never } | { gel: number; usd?: never };

/** Price plate: dawn ground with dark figures, so the accent stays readable. */
export function PricePlate({ usd, gel, size = "md", className }: Amount & { size?: Size; className?: string }) {
  return (
    <span
      className={cx(
        "tabular inline-block whitespace-nowrap rounded-sm bg-accent px-2 font-semibold text-night",
        sizes[size],
        className,
      )}
    >
      {usd === undefined ? lari(gel) : dollars(usd)}
    </span>
  );
}
