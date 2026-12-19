import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Section headers use serif and never all-caps. The title stands alone, without a label above it. */
export function SectionHeader({
  title,
  as: Heading = "h2",
  action,
  className,
}: {
  kicker?: string;
  title: string;
  as?: "h1" | "h2";
  action?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("mb-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-2", className)}>
      <div className="min-w-0">
        <Heading className="font-serif text-[28px] leading-[36px] md:text-[32px] md:leading-[40px]">
          {title}
        </Heading>
      </div>
      {action}
    </header>
  );
}
