import { ArrowRight } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

type Variant = "primary" | "cta" | "ghost" | "outline";
type Size = "sm" | "md" | "lg";
type Tone = "default" | "dark";

const base =
  "inline-flex items-center justify-center gap-2 rounded-md text-center font-semibold " +
  "transition-colors duration-150 disabled:pointer-events-none disabled:opacity-55";

const sizeStyles: Record<Size, string> = {
  sm: "min-h-[44px] px-4 text-[14px] leading-[20px]",
  md: "min-h-[48px] px-5 text-[15px] leading-[20px]",
  lg: "min-h-[54px] px-6 text-[16px] leading-[22px]",
};

/** Dark text on dawn: white on dawn is only 2.9:1, night is above 6:1. */
function variantStyles(variant: Variant, tone: Tone): string {
  if (variant === "cta") return "bg-accent text-night hover:bg-dawn-soft";
  if (variant === "primary") return "bg-primary text-surface hover:bg-primary-hover";
  if (variant === "outline") {
    return tone === "dark"
      ? "border border-white/40 text-snow hover:border-white hover:bg-white/10"
      : "border border-line bg-surface text-ink hover:border-primary";
  }
  return tone === "dark" ? "text-snow hover:bg-white/10" : "text-ink hover:text-primary";
}

type CommonProps = {
  variant?: Variant;
  size?: Size;
  tone?: Tone;
  className?: string;
  children: ReactNode;
  arrow?: boolean;
};

const arrowIcon = <ArrowRight aria-hidden="true" strokeWidth={1.75} className="h-[18px] w-[18px] shrink-0" />;

export function Button({
  variant = "primary",
  size = "md",
  tone = "default",
  className,
  children,
  arrow,
  type = "button",
  ...rest
}: CommonProps & Omit<ComponentProps<"button">, keyof CommonProps>) {
  return (
    <button type={type} className={cn(base, sizeStyles[size], variantStyles(variant, tone), className)} {...rest}>
      {children}
      {arrow ? arrowIcon : null}
    </button>
  );
}

/** Locale-aware: pass the path without a language prefix. */
export function LinkButton({
  variant = "primary",
  size = "md",
  tone = "default",
  className,
  href,
  children,
  arrow,
}: CommonProps & { href: string }) {
  return (
    <Link href={href as never} className={cn(base, sizeStyles[size], variantStyles(variant, tone), className)}>
      {children}
      {arrow ? arrowIcon : null}
    </Link>
  );
}
