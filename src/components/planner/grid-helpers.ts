import { ROW_GROUPS, type RowGroup } from "@/shared/planner";
import type { PlanRowData } from "./use-plan";

/** Rows grouped by section, in the canonical section order, keeping each row's position. */
export function groupRows(rows: PlanRowData[]) {
  const out: { group: RowGroup; rows: PlanRowData[] }[] = [];
  for (const g of ROW_GROUPS) {
    const r = rows.filter((x) => x.group === g);
    if (r.length) out.push({ group: g, rows: r });
  }
  return out;
}

export function entryMap(row: PlanRowData) {
  return new Map(row.entries.map((e) => [e.slot, e.value]));
}
