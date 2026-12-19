import { cn } from "@/lib/cn";

const sizes = {
  sm: "text-small",
  md: "text-[19px] leading-[26px]",
  lg: "text-[26px] leading-[34px]",
} as const;

export type Size = keyof typeof sizes;

/** Price plate: dawn ground with dark figures, so the accent stays readable. */
export function PricePlate({ gel, size = "md", className }: { gel: number; size?: Size; className?: string }) {
  return (
    <span
      className={cn(
        "tabular inline-block whitespace-nowrap rounded-sm bg-accent px-2 font-semibold text-night",
        sizes[size],
        className,
      )}
    >
      {gel.toLocaleString("en-US")} ₾
    </span>
  );
}
