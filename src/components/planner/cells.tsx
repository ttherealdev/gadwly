"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Check, Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { RowKind } from "@/shared/planner";

type CellProps = {
  kind: RowKind;
  value: string | null;
  target?: number | null;
  unit?: string | null;
  disabled?: boolean;
  isToday?: boolean;
  size?: "md" | "lg";
  onChange: (value: string | null) => void;
  label?: string;
};

export function PlanCell(props: CellProps) {
  if (props.kind === "CHECK") return <CheckCell {...props} />;
  if (props.kind === "NUMBER") return <NumberCell {...props} />;
  return <TextCell {...props} />;
}

function CheckCell({ value, disabled, onChange, size = "md", label, isToday }: CellProps) {
  const on = value === "1";
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(on ? null : "1")}
      className={cn(
        "grid place-items-center rounded-xl border-2 transition-all disabled:cursor-not-allowed disabled:opacity-30",
        size === "lg" ? "size-11" : "size-9",
        on
          ? "border-success bg-success text-success-foreground shadow-sm"
          : cn("border-border bg-card hover:border-success/60 hover:bg-success/8", isToday && "border-primary/40"),
      )}
    >
      {on && <Check className="tick-pop size-5" strokeWidth={3} />}
    </button>
  );
}

function NumberCell({ value, target, unit, disabled, onChange, size = "md", label, isToday }: CellProps) {
  const t = useTranslations("planner.cell");
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value ?? "");
  const n = value ? Number(value) : 0;
  const ratio = target ? Math.min(1, n / target) : n > 0 ? 1 : 0;
  const done = target ? n >= target : n > 0;
  const commit = (v: string) => {
    onChange(v.trim() === "" || Number(v) === 0 ? null : String(Number(v)));
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={(o) => { setOpen(o); if (o) setDraft(value ?? ""); }}>
      <PopoverTrigger
        disabled={disabled}
        aria-label={label}
        className={cn(
          "relative grid place-items-center overflow-hidden rounded-xl border-2 text-sm font-bold tabular transition-colors disabled:cursor-not-allowed disabled:opacity-30",
          size === "lg" ? "h-11 min-w-16 px-3" : "h-9 min-w-12 px-2",
          done ? "border-success bg-success/12 text-success" : value ? "border-warning/60 text-foreground" : cn("border-border bg-card text-muted-foreground hover:border-primary/50", isToday && "border-primary/40"),
        )}
      >
        {!done && value && (
          <span aria-hidden className="absolute inset-y-0 start-0 bg-warning/20" style={{ width: `${ratio * 100}%` }} />
        )}
        <span className="relative">{value ?? "–"}</span>
      </PopoverTrigger>
      <PopoverContent className="w-64">
        <form onSubmit={(e) => { e.preventDefault(); commit(draft); }} className="space-y-3">
          <div className="text-sm font-semibold">{label}</div>
          <div className="flex items-center gap-2">
            <Button size="icon" variant="outline" onClick={() => setDraft(String(Math.max(0, Number(draft || 0) - 1)))} aria-label={t("decrease")}>
              <Minus />
            </Button>
            <Input type="number" inputMode="decimal" autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} className="text-center text-lg font-bold" />
            <Button size="icon" variant="outline" onClick={() => setDraft(String(Number(draft || 0) + 1))} aria-label={t("increase")}>
              <Plus />
            </Button>
          </div>
          {target ? (
            <p className="text-xs text-muted-foreground">{t("target", { target, unit: unit ?? "" })}</p>
          ) : null}
          <div className="flex gap-2">
            {target ? (
              <Button variant="secondary" className="flex-1" onClick={() => commit(String(target))}>
                {t("fill")}
              </Button>
            ) : null}
            <Button type="submit" className="flex-1">{t("save")}</Button>
          </div>
          {value && (
            <Button variant="destructive-ghost" size="sm" className="w-full" onClick={() => commit("")}>
              {t("clear")}
            </Button>
          )}
        </form>
      </PopoverContent>
    </Popover>
  );
}

function TextCell({ value, disabled, onChange, size = "md", label, isToday }: CellProps) {
  const t = useTranslations("planner.cell");
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value ?? "");
  const commit = (v: string) => {
    onChange(v.trim() ? v.trim() : null);
    setOpen(false);
  };
  return (
    <Popover open={open} onOpenChange={(o) => { setOpen(o); if (o) setDraft(value ?? ""); }}>
      <PopoverTrigger
        disabled={disabled}
        aria-label={label}
        title={value ?? undefined}
        className={cn(
          "flex items-center justify-center overflow-hidden rounded-xl border-2 px-2 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-30",
          size === "lg" ? "h-11 w-full justify-start text-sm" : "h-9 w-full max-w-28",
          value ? "border-primary/30 bg-primary/8 text-foreground" : cn("border-dashed border-border text-muted-foreground hover:border-primary/50", isToday && "border-primary/40"),
        )}
      >
        <span className="truncate">{value ?? "+"}</span>
      </PopoverTrigger>
      <PopoverContent>
        <form onSubmit={(e) => { e.preventDefault(); commit(draft); }} className="space-y-3">
          <div className="text-sm font-semibold">{label}</div>
          <Textarea
            autoFocus
            rows={3}
            value={draft}
            maxLength={500}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                commit(draft);
              }
            }}
            placeholder={t("textPlaceholder")}
          />
          <div className="flex gap-2">
            {value && (
              <Button variant="destructive-ghost" onClick={() => commit("")}>
                {t("clear")}
              </Button>
            )}
            <Button type="submit" className="flex-1">{t("save")}</Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  );
}
