import { cn } from "@/lib/cn";

/** Quiet text tag. The label says what it is, so it carries no color of its own. */
export function CategoryTag({ children, className }: { tone?: string; children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-pill border border-line px-2 text-[12px] leading-[20px] text-ink-muted",
        className,
      )}
    >
      {children}
    </span>
  );
}
