"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useExams } from "./use-exams";

export type ExamItem = { id: string; label: string; targetDate: Date };

function toLocalInput(d: Date) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function ExamDialog({ open, onOpenChange, exam }: { open: boolean; onOpenChange: (v: boolean) => void; exam?: ExamItem | null }) {
  const t = useTranslations("exams");
  const { upsert } = useExams();
  const [label, setLabel] = useState("");
  const [date, setDate] = useState("");
  const [id, setId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [wasOpen, setWasOpen] = useState(false);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setLabel(exam?.label ?? "");
      setDate(exam ? toLocalInput(exam.targetDate) : "");
      setId(exam?.id ?? crypto.randomUUID());
      setError(null);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{exam ? t("editTitle") : t("addTitle")}</DialogTitle>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!label.trim() || !date) return;
            upsert.mutate(
              { id, label: label.trim(), targetDate: new Date(date) },
              {
                onSuccess: () => onOpenChange(false),
                onError: (err) => setError(err.message === "DUPLICATE_EXAM" ? t("errorDuplicate") : t("errorGeneric")),
              },
            );
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="exam-label">{t("name")}</Label>
            <Input id="exam-label" autoFocus required maxLength={60} value={label} onChange={(e) => setLabel(e.target.value)} placeholder={t("namePlaceholder")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="exam-date">{t("date")}</Label>
            <Input id="exam-date" type="datetime-local" required value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <DialogFooter>
            <Button variant="ghost" onClick={() => onOpenChange(false)}>{t("cancel")}</Button>
            <Button type="submit" disabled={upsert.isPending}>{upsert.isPending ? t("saving") : t("save")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
