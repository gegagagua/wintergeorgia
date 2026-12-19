"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Tone = "default" | "dark";

const control =
  "w-full rounded-sm border px-3 text-[16px] transition-colors duration-150 disabled:opacity-60";
const toneClass: Record<Tone, string> = {
  default: "border-line bg-surface text-ink placeholder:text-ink-muted hover:border-ink-muted",
  dark: "border-white/35 bg-white/10 text-snow placeholder:text-white/70 hover:border-white/60",
};

export function Field({
  label,
  hint,
  error,
  children,
  htmlFor,
  optional,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  htmlFor?: string;
  optional?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="flex items-center gap-2 text-small font-medium text-ink">
        {label}
        {optional ? <span className="text-small font-normal text-ink-muted">— optional</span> : null}
      </label>
      {children}
      {hint && !error ? <p className="text-small text-ink-muted">{hint}</p> : null}
      {error ? <p className="text-small text-status-closed">{error}</p> : null}
    </div>
  );
}

export function Input({ className, tone = "default", ...rest }: ComponentProps<"input"> & { tone?: Tone }) {
  return <input className={cn(control, "h-[46px]", toneClass[tone], className)} {...rest} />;
}

export function Textarea({ className, rows = 4, ...rest }: ComponentProps<"textarea">) {
  return <textarea rows={rows} className={cn(control, "py-2", toneClass.default, className)} {...rest} />;
}

export function Select({ className, children, ...rest }: ComponentProps<"select">) {
  return (
    <select className={cn(control, "h-[46px]", toneClass.default, className)} {...rest}>
      {children}
    </select>
  );
}

const tick = "mt-[5px] h-[18px] w-[18px] shrink-0 accent-[var(--primary)]";

export function RadioGroup({
  name,
  options,
  value,
  onChange,
  className,
}: {
  name: string;
  options: { value: string; label: string; hint?: string }[];
  value?: string;
  onChange?: (v: string) => void;
  className?: string;
}) {
  return (
    <div role="radiogroup" className={cn("grid gap-2", className)}>
      {options.map((o) => (
        <label
          key={o.value}
          className={cn(
            "flex cursor-pointer items-start gap-3 rounded-md border p-3.5 transition-colors duration-150",
            value === o.value ? "border-primary bg-primary/[0.06]" : "border-line hover:border-ink-muted",
          )}
        >
          <input
            type="radio"
            name={name}
            value={o.value}
            checked={value === o.value}
            onChange={() => onChange?.(o.value)}
            className={tick}
          />
          <span>
            <span className="block text-ink">{o.label}</span>
            {o.hint ? <span className="mt-0.5 block text-small text-ink-muted">{o.hint}</span> : null}
          </span>
        </label>
      ))}
    </div>
  );
}

export function Checkbox({
  label,
  hint,
  className,
  ...rest
}: Omit<ComponentProps<"input">, "type"> & { label: string; hint?: string }) {
  return (
    <label className={cn("flex min-h-[44px] cursor-pointer items-start gap-3", className)}>
      <input type="checkbox" className={tick} {...rest} />
      <span>
        <span className="block text-ink">{label}</span>
        {hint ? <span className="mt-0.5 block text-small text-ink-muted">{hint}</span> : null}
      </span>
    </label>
  );
}
