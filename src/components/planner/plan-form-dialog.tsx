"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Check } from "lucide-react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { PLAN_COLORS, toYmd, type PlanColor } from "@/shared/planner";
import { TEMPLATE_IDS, type TemplateId } from "@/shared/planner-templates";
import { EMOJIS, PLAN_COLOR } from "./meta";

export type PlanFormValues = {
  title: string;
  emoji: string | null;
  color: PlanColor;
  startDate: string;
  weeks: number;
  template: TemplateId;
};

/** Most Arab-world study weeks start on Saturday: default to the latest Saturday. */
function lastSaturday() {
  const d = new Date();
  d.setDate(d.getDate() - ((d.getDay() + 1) % 7));
  return toYmd(d);
}

export function PlanFormDialog({
  open,
  onOpenChange,
  initial,
  mode,
  onSubmit,
  pending,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  initial?: Partial<PlanFormValues>;
  mode: "create" | "edit";
  onSubmit: (v: PlanFormValues) => void;
  pending?: boolean;
}) {
  const t = useTranslations("planner.form");
  const make = (): PlanFormValues => ({
    title: "",
    emoji: "📚",
    color: "blue",
    startDate: lastSaturday(),
    weeks: 4,
    template: "routine",
    ...initial,
  });
  const [v, setV] = useState<PlanFormValues>(make);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setV(make());
  }
  const set = <K extends keyof PlanFormValues>(k: K, val: PlanFormValues[K]) => setV((p) => ({ ...p, [k]: val }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{mode === "create" ? t("createTitle") : t("editTitle")}</DialogTitle>
        </DialogHeader>
        <form
          className="space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            if (v.title.trim()) onSubmit({ ...v, title: v.title.trim() });
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="plan-title">{t("title")}</Label>
            <Input id="plan-title" autoFocus required maxLength={80} value={v.title} onChange={(e) => set("title", e.target.value)} placeholder={t("titlePlaceholder")} />
          </div>

          <div className="space-y-2">
            <Label>{t("icon")}</Label>
            <div className="flex flex-wrap gap-1.5">
              {EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => set("emoji", em)}
                  className={cn("grid size-10 place-items-center rounded-xl text-xl transition", v.emoji === em ? "bg-primary/15 ring-2 ring-primary" : "bg-muted hover:bg-secondary")}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>{t("color")}</Label>
            <div className="flex gap-2">
              {PLAN_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={c}
                  onClick={() => set("color", c)}
                  className={cn("grid size-9 place-items-center rounded-full text-white ring-offset-2 ring-offset-card transition", PLAN_COLOR[c].bg, v.color === c && `ring-2 ${PLAN_COLOR[c].ring}`)}
                >
                  {v.color === c && <Check className="size-4" strokeWidth={3} />}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="plan-start">{t("startDate")}</Label>
              <Input id="plan-start" type="date" required value={v.startDate} onChange={(e) => set("startDate", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="plan-weeks">{t("weeks")}</Label>
              <Input id="plan-weeks" type="number" min={1} max={52} required value={v.weeks} onChange={(e) => set("weeks", Math.max(1, Math.min(52, Number(e.target.value) || 1)))} />
            </div>
          </div>

          {mode === "create" && (
            <div className="space-y-2">
              <Label>{t("template")}</Label>
              <div className="grid gap-2 sm:grid-cols-2">
                {TEMPLATE_IDS.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => set("template", id)}
                    className={cn(
                      "rounded-2xl border-2 p-3 text-start transition-colors",
                      v.template === id ? "border-primary bg-primary/6" : "border-border hover:border-primary/40",
                    )}
                  >
                    <div className="font-bold">{t(`templates.${id}.name`)}</div>
                    <div className="mt-0.5 text-xs text-muted-foreground">{t(`templates.${id}.desc`)}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="ghost" onClick={() => onOpenChange(false)}>{t("cancel")}</Button>
            <Button type="submit" disabled={pending || !v.title.trim()}>{mode === "create" ? t("create") : t("save")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
