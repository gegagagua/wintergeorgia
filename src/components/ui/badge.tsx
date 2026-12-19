import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Tone = "neutral" | "primary" | "accent" | "muted" | "glass";

const toneClass: Record<Tone, string> = {
  neutral: "border-line bg-surface text-ink",
  primary: "border-primary/25 bg-primary/[0.08] text-ink",
  accent: "border-accent bg-accent text-night",
  muted: "border-line bg-surface-raised text-ink-muted",
  glass: "border-white/15 bg-white/10 text-snow",
};

export function Badge({
  tone = "neutral",
  size = "md",
  icon,
  children,
  className,
  ...rest
}: { tone?: Tone; size?: "sm" | "md"; icon?: ReactNode } & ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-pill border font-medium",
        size === "sm" ? "px-2 text-[12px] leading-[22px]" : "px-3 text-small leading-[26px]",
        toneClass[tone],
        className,
      )}
      {...rest}
    >
      {icon}
      {children}
    </span>
  );
}
