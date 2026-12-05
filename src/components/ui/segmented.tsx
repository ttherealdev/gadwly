"use client";
import { cn } from "@/lib/utils";

/** Simple segmented control (radio group look). */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  className,
  size = "default",
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: React.ReactNode }[];
  className?: string;
  size?: "default" | "sm";
}) {
  return (
    <div role="radiogroup" className={cn("inline-flex gap-1 rounded-lg border-2 border-ink bg-card p-1 shadow-brutal-sm", className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "flex flex-1 items-center justify-center gap-1.5 rounded-md font-bold whitespace-nowrap transition-colors",
            size === "sm" ? "h-7 px-2.5 text-xs" : "h-8 px-3 text-sm",
            value === o.value ? "bg-ink text-background" : "text-muted-foreground hover:bg-secondary hover:text-night",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
