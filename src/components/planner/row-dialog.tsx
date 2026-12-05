"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Check, Hash, Type } from "lucide-react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Segmented } from "@/components/ui/segmented";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { ROW_GROUPS, ALL_DAYS_MASK, dateOfSlot, type RowCadence, type RowGroup, type RowKind } from "@/shared/planner";
import { PRAYERS, type PrayerKey } from "@/shared/prayer";
import { GROUP_ICON } from "./meta";
import type { PlanRowData } from "./use-plan";

export type RowDraft = {
  label: string;
  kind: RowKind;
  group: RowGroup;
  cadence: RowCadence;
  target: number | null;
  unit: string | null;
  weekdays: number;
  prayer: PrayerKey | null;
};

const empty: RowDraft = {
  label: "",
  kind: "CHECK",
  group: "TASK",
  cadence: "DAILY",
  target: null,
  unit: null,
  weekdays: ALL_DAYS_MASK,
  prayer: null,
};

export function RowDialog({
  open,
  onOpenChange,
  row,
  defaultGroup,
  startDate,
  onSubmit,
  pending,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  row?: PlanRowData | null;
  defaultGroup?: RowGroup;
  startDate: Date | string;
  onSubmit: (draft: RowDraft) => void;
  pending?: boolean;
}) {
  const t = useTranslations("planner.row");
  const tg = useTranslations("planner.groups");
  const tp = useTranslations("prayers");
  const initial: RowDraft = row
    ? {
        label: row.label,
        kind: row.kind,
        group: row.group,
        cadence: row.cadence,
        target: row.target,
        unit: row.unit,
        weekdays: row.weekdays,
        prayer: (row.prayer as PrayerKey | null) ?? null,
      }
    : { ...empty, group: defaultGroup ?? "TASK" };
  const [d, setD] = useState<RowDraft>(initial);
  const [lastKey, setLastKey] = useState<string | null>(null);
  const key = `${open}:${row?.id ?? "new"}:${defaultGroup}`;
  if (key !== lastKey) {
    setLastKey(key);
    setD(initial);
  }
  const set = <K extends keyof RowDraft>(k: K, v: RowDraft[K]) => setD((p) => ({ ...p, [k]: v }));

  // Weekday labels follow the plan's own first day.
  const dayNames = Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(undefined, { weekday: "narrow", timeZone: "UTC" }).format(dateOfSlot(startDate, i)),
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{row ? t("editTitle") : t("addTitle")}</DialogTitle>
        </DialogHeader>
        <form
          className="space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            if (d.label.trim()) onSubmit({ ...d, label: d.label.trim() });
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="row-label">{t("label")}</Label>
            <Input id="row-label" autoFocus required maxLength={80} value={d.label} onChange={(e) => set("label", e.target.value)} placeholder={t("labelPlaceholder")} />
          </div>

          <div className="space-y-2">
            <Label>{t("kind")}</Label>
            <Segmented
              className="w-full"
              value={d.kind}
              onChange={(v) => set("kind", v)}
              options={[
                { value: "CHECK", label: <><Check className="size-4" />{t("kinds.CHECK")}</> },
                { value: "TEXT", label: <><Type className="size-4" />{t("kinds.TEXT")}</> },
                { value: "NUMBER", label: <><Hash className="size-4" />{t("kinds.NUMBER")}</> },
              ]}
            />
            <p className="text-xs text-muted-foreground">{t(`kindHint.${d.kind}`)}</p>
          </div>

          {d.kind === "NUMBER" && (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="row-target">{t("target")}</Label>
                <Input id="row-target" type="number" min={0} step="any" value={d.target ?? ""} onChange={(e) => set("target", e.target.value ? Number(e.target.value) : null)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="row-unit">{t("unit")}</Label>
                <Input id="row-unit" maxLength={20} value={d.unit ?? ""} onChange={(e) => set("unit", e.target.value || null)} placeholder={t("unitPlaceholder")} />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>{t("group")}</Label>
              <Select value={d.group} onValueChange={(v) => set("group", v as RowGroup)}>
                <SelectTrigger>
                  <SelectValue>{(v: RowGroup) => tg(v)}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {ROW_GROUPS.map((g) => {
                    const Icon = GROUP_ICON[g];
                    return (
                      <SelectItem key={g} value={g}>
                        <span className="flex items-center gap-2"><Icon className="size-4" />{tg(g)}</span>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{t("cadence")}</Label>
              <Segmented
                className="w-full"
                value={d.cadence}
                onChange={(v) => set("cadence", v)}
                options={[
                  { value: "DAILY", label: t("daily") },
                  { value: "WEEKLY", label: t("weeklyOnce") },
                ]}
              />
            </div>
          </div>

          {d.cadence === "DAILY" && (
            <div className="space-y-2">
              <Label>{t("days")}</Label>
              <div className="flex gap-1.5">
                {dayNames.map((n, i) => {
                  const on = (d.weekdays & (1 << i)) !== 0;
                  return (
                    <button
                      key={i}
                      type="button"
                      aria-pressed={on}
                      onClick={() => {
                        const next = d.weekdays ^ (1 << i);
                        if (next !== 0) set("weekdays", next);
                      }}
                      className={cn(
                        "grid size-9 flex-1 place-items-center rounded-xl text-sm font-bold transition-colors",
                        on ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-secondary",
                      )}
                    >
                      {n}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {d.group === "PRAYER" && (
            <div className="space-y-2">
              <Label>{t("linkPrayer")}</Label>
              <Select value={d.prayer ?? "none"} onValueChange={(v) => set("prayer", v === "none" ? null : (v as PrayerKey))}>
                <SelectTrigger>
                  <SelectValue>{(v: string) => (v === "none" ? t("noPrayer") : tp(v as PrayerKey))}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">{t("noPrayer")}</SelectItem>
                  {PRAYERS.map((p) => (
                    <SelectItem key={p} value={p}>{tp(p)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">{t("linkPrayerHint")}</p>
            </div>
          )}

          <DialogFooter>
            <Button variant="ghost" onClick={() => onOpenChange(false)}>{t("cancel")}</Button>
            <Button type="submit" disabled={pending || !d.label.trim()}>{row ? t("save") : t("add")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
