import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "../trpc";
import { guard } from "@/lib/trpc-errors";
import type { Context } from "../context";
import {
  PLAN_COLORS,
  ROW_CADENCES,
  ROW_GROUPS,
  ROW_KINDS,
  dayIndex,
  weekProgress,
  scheduleKeyOf,
  maskFromScheduleDays,
  MISSED,
  type WeekdayKey,
  type RowKind,
  type RowCadence,
} from "@/shared/planner";
import { TEMPLATES, TEMPLATE_IDS } from "@/shared/planner-templates";
import { PRAYERS } from "@/shared/prayer";

type Db = Context["db"];

const ymd = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const toDate = (s: string) => new Date(`${s}T00:00:00.000Z`);

const planFields = z.object({
  title: z.string().trim().min(1).max(80),
  description: z.string().trim().max(500).nullish(),
  emoji: z.string().max(8).nullish(),
  color: z.enum(PLAN_COLORS),
  startDate: ymd,
  weeks: z.number().int().min(1).max(52),
});

const rowFields = z.object({
  label: z.string().trim().min(1).max(80),
  kind: z.enum(ROW_KINDS),
  group: z.enum(ROW_GROUPS),
  cadence: z.enum(ROW_CADENCES),
  target: z.number().positive().max(100000).nullish(),
  unit: z.string().trim().max(20).nullish(),
  weekdays: z.number().int().min(1).max(127),
  prayer: z.enum(PRAYERS).nullish(),
  scheduleKey: z.string().trim().max(120).transform(scheduleKeyOf).nullish(),
  focusLabel: z.string().trim().max(80).nullish(),
});

type Slot = { day: WeekdayKey; startTime: string; endTime: string };

/** Timetable slots grouped by link key, for the given keys only. */
async function slotsByKey(db: Db, userId: string, keys: (string | null)[]) {
  const wanted = new Set(keys.filter((k): k is string => !!k));
  const map = new Map<string, Slot[]>();
  if (!wanted.size) return map;
  const items = await db.scheduleItem.findMany({
    where: { userId },
    select: { title: true, day: true, startTime: true, endTime: true },
    orderBy: { startTime: "asc" },
  });
  for (const it of items) {
    const key = scheduleKeyOf(it.title);
    if (!wanted.has(key)) continue;
    map.set(key, [...(map.get(key) ?? []), { day: it.day, startTime: it.startTime, endTime: it.endTime }]);
  }
  return map;
}

/** Linked rows take their active weekdays (and times) from the timetable. */
function withSchedule<R extends { scheduleKey: string | null; weekdays: number }>(rows: R[], startDate: Date, map: Map<string, Slot[]>) {
  return rows.map((r) => {
    const slots = r.scheduleKey ? map.get(r.scheduleKey) ?? [] : [];
    const mask = slots.length ? maskFromScheduleDays(startDate, slots.map((x) => x.day)) : 0;
    return { ...r, weekdays: mask || r.weekdays, schedule: slots };
  });
}

async function assertPlan(db: Db, userId: string, planId: string) {
  const plan = await db.plan.findFirst({ where: { id: planId, userId }, select: { id: true, weeks: true } });
  if (!plan) throw new TRPCError({ code: "NOT_FOUND" });
  return plan;
}

async function assertRow(db: Db, userId: string, rowId: string) {
  const row = await db.planRow.findFirst({
    where: { id: rowId, plan: { userId } },
    select: { id: true, kind: true, cadence: true, plan: { select: { weeks: true } } },
  });
  if (!row) throw new TRPCError({ code: "NOT_FOUND" });
  return row;
}

const rowSelect = {
  id: true,
  label: true,
  kind: true,
  group: true,
  cadence: true,
  target: true,
  unit: true,
  weekdays: true,
  prayer: true,
  scheduleKey: true,
  focusLabel: true,
  position: true,
} as const;

export const plannerRouter = router({
  /** All plans with this-week progress, newest first. */
  list: protectedProcedure.input(z.object({ today: ymd, archived: z.boolean().default(false) })).query(async ({ ctx, input }) => {
    const plans = await ctx.db.plan.findMany({
      where: { userId: ctx.userId, archived: input.archived },
      orderBy: { updatedAt: "desc" },
      include: {
        rows: { select: { ...rowSelect, entries: { select: { rowId: true, slot: true, value: true } } } },
      },
    });
    const map = await slotsByKey(ctx.db, ctx.userId, plans.flatMap((p) => p.rows.map((r) => r.scheduleKey)));
    return plans.map(({ rows: rawRows, ...plan }) => {
      const rows = withSchedule(rawRows, plan.startDate, map);
      const day = dayIndex(plan.startDate, input.today);
      const week = Math.min(Math.max(Math.floor(day / 7), 0), plan.weeks - 1);
      const entries = rows.flatMap((r) => r.entries);
      const total = { done: 0, total: 0 };
      for (let w = 0; w < plan.weeks; w++) {
        const p = weekProgress(rows as never, entries, w, day);
        total.done += p.done;
        total.total += p.total;
      }
      return {
        ...plan,
        rowCount: rows.length,
        currentWeek: week,
        dayIndex: day,
        thisWeek: weekProgress(rows as never, entries, week, day),
        overall: total,
      };
    });
  }),

  get: protectedProcedure.input(z.object({ id: z.string() })).query(async ({ ctx, input }) => {
    const plan = await ctx.db.plan.findFirst({
      where: { id: input.id, userId: ctx.userId },
      include: {
        rows: {
          orderBy: { position: "asc" },
          select: { ...rowSelect, entries: { select: { slot: true, value: true } } },
        },
      },
    });
    if (!plan) throw new TRPCError({ code: "NOT_FOUND" });
    const map = await slotsByKey(ctx.db, ctx.userId, plan.rows.map((r) => r.scheduleKey));
    return { ...plan, rows: withSchedule(plan.rows, plan.startDate, map) };
  }),

  /** Distinct timetable classes the user can link a row to. */
  scheduleOptions: protectedProcedure.query(async ({ ctx }) => {
    const items = await ctx.db.scheduleItem.findMany({ where: { userId: ctx.userId }, select: { title: true } });
    const seen = new Map<string, string>();
    for (const it of items) if (!seen.has(scheduleKeyOf(it.title))) seen.set(scheduleKeyOf(it.title), it.title.trim());
    return [...seen].map(([key, title]) => ({ key, title }));
  }),

  /** Which active plans track each timetable class (key -> plans). */
  scheduleLinks: protectedProcedure.query(async ({ ctx }) => {
    const rows = await ctx.db.planRow.findMany({
      where: { scheduleKey: { not: null }, plan: { userId: ctx.userId, archived: false } },
      select: { scheduleKey: true, plan: { select: { id: true, title: true, emoji: true } } },
    });
    const out: Record<string, { id: string; title: string; emoji: string | null }[]> = {};
    for (const r of rows) (out[r.scheduleKey!] ??= []).push(r.plan);
    return out;
  }),

  /** Track timetable classes in a plan: one CHECK row per class (attendance), skipping ones already linked. */
  linkSchedule: protectedProcedure
    .input(z.object({ planId: z.string(), titles: z.array(z.string().trim().min(1).max(120)).min(1).max(50) }))
    .mutation(async ({ ctx, input }) => {
      await assertPlan(ctx.db, ctx.userId, input.planId);
      const existing = await ctx.db.planRow.findMany({ where: { planId: input.planId }, select: { scheduleKey: true, position: true } });
      const have = new Set(existing.map((r) => r.scheduleKey));
      let pos = Math.max(-1, ...existing.map((r) => r.position)) + 1;
      const fresh = [...new Map(input.titles.map((t) => [scheduleKeyOf(t), t])).entries()].filter(([k]) => !have.has(k));
      if (fresh.length) {
        await ctx.db.planRow.createMany({
          data: fresh.map(([key, title]) => ({ planId: input.planId, label: title, kind: "CHECK", group: "LESSON", scheduleKey: key, position: pos++ })),
        });
      }
      return { added: fresh.length };
    }),

  create: protectedProcedure
    .input(planFields.extend({ template: z.enum(TEMPLATE_IDS).default("blank"), locale: z.enum(["ar", "en"]).default("ar") }))
    .mutation(async ({ ctx, input }) => {
      const { template, locale, startDate, ...fields } = input;
      const rows = TEMPLATES[template].map((r, i) => ({
        label: r.label[locale],
        kind: r.kind,
        group: r.group,
        cadence: r.cadence ?? "DAILY",
        target: r.target ?? null,
        unit: r.unit?.[locale] ?? null,
        prayer: r.prayer ?? null,
        focusLabel: r.focusLabel ?? null,
        position: i,
      }));
      return ctx.db.plan.create({
        data: { ...fields, startDate: toDate(startDate), userId: ctx.userId, rows: { create: rows } },
        select: { id: true },
      });
    }),

  update: protectedProcedure
    .input(planFields.partial().extend({ id: z.string(), archived: z.boolean().optional() }))
    .mutation(async ({ ctx, input }) => {
      const { id, startDate, ...rest } = input;
      await assertPlan(ctx.db, ctx.userId, id);
      return ctx.db.plan.update({
        where: { id },
        data: { ...rest, ...(startDate ? { startDate: toDate(startDate) } : {}) },
        select: { id: true },
      });
    }),

  delete: protectedProcedure.input(z.object({ id: z.string() })).mutation(async ({ ctx, input }) => {
    const res = await ctx.db.plan.deleteMany({ where: { id: input.id, userId: ctx.userId } });
    if (res.count === 0) throw new TRPCError({ code: "NOT_FOUND" });
    return { ok: true };
  }),

  /** Copies a plan's rows (not its entries) into a new plan starting on `startDate`. */
  duplicate: protectedProcedure.input(z.object({ id: z.string(), startDate: ymd })).mutation(async ({ ctx, input }) => {
    const src = await ctx.db.plan.findFirst({
      where: { id: input.id, userId: ctx.userId },
      include: { rows: { orderBy: { position: "asc" } } },
    });
    if (!src) throw new TRPCError({ code: "NOT_FOUND" });
    return ctx.db.plan.create({
      data: {
        userId: ctx.userId,
        title: src.title,
        description: src.description,
        emoji: src.emoji,
        color: src.color,
        weeks: src.weeks,
        startDate: toDate(input.startDate),
        rows: {
          create: src.rows.map(({ label, kind, group, cadence, target, unit, weekdays, prayer, scheduleKey, focusLabel, position }) => ({
            label, kind, group, cadence, target, unit, weekdays, prayer, scheduleKey, focusLabel, position,
          })),
        },
      },
      select: { id: true },
    });
  }),

  addRow: protectedProcedure.input(rowFields.extend({ planId: z.string() })).mutation(async ({ ctx, input }) => {
    const { planId, ...data } = input;
    await assertPlan(ctx.db, ctx.userId, planId);
    const last = await ctx.db.planRow.findFirst({ where: { planId }, orderBy: { position: "desc" }, select: { position: true } });
    return ctx.db.planRow.create({ data: { ...data, planId, position: (last?.position ?? -1) + 1 }, select: rowSelect });
  }),

  /** Adds the five daily prayers (skipping ones already present). */
  addPrayerRows: protectedProcedure
    .input(z.object({ planId: z.string(), locale: z.enum(["ar", "en"]).default("ar") }))
    .mutation(async ({ ctx, input }) => {
      await assertPlan(ctx.db, ctx.userId, input.planId);
      const existing = await ctx.db.planRow.findMany({ where: { planId: input.planId }, select: { prayer: true, position: true } });
      const have = new Set(existing.map((r) => r.prayer));
      const prayerRows = TEMPLATES.prayers.filter((r) => r.prayer && !have.has(r.prayer));
      // Prayers go on top: shift the rest down.
      await ctx.db.$transaction([
        ctx.db.planRow.updateMany({ where: { planId: input.planId }, data: { position: { increment: prayerRows.length } } }),
        ctx.db.planRow.createMany({
          data: prayerRows.map((r, i) => ({
            planId: input.planId,
            label: r.label[input.locale],
            kind: r.kind,
            group: r.group,
            prayer: r.prayer,
            position: i,
          })),
        }),
      ]);
      return { added: prayerRows.length };
    }),

  updateRow: protectedProcedure.input(rowFields.partial().extend({ id: z.string() })).mutation(async ({ ctx, input }) => {
    const { id, ...data } = input;
    const row = await assertRow(ctx.db, ctx.userId, id);
    // Changing kind/cadence makes old values meaningless — drop them.
    const reset =
      (data.kind && data.kind !== (row.kind as RowKind)) || (data.cadence && data.cadence !== (row.cadence as RowCadence));
    return ctx.db.$transaction(async (tx) => {
      if (reset) await tx.planEntry.deleteMany({ where: { rowId: id } });
      return tx.planRow.update({ where: { id }, data, select: rowSelect });
    });
  }),

  deleteRow: protectedProcedure.input(z.object({ id: z.string() })).mutation(async ({ ctx, input }) => {
    await assertRow(ctx.db, ctx.userId, input.id);
    await ctx.db.planRow.delete({ where: { id: input.id } });
    return { ok: true };
  }),

  reorderRows: protectedProcedure
    .input(z.object({ planId: z.string(), ids: z.array(z.string()).max(200) }))
    .mutation(async ({ ctx, input }) => {
      await assertPlan(ctx.db, ctx.userId, input.planId);
      await ctx.db.$transaction(
        input.ids.map((id, position) => ctx.db.planRow.updateMany({ where: { id, planId: input.planId }, data: { position } })),
      );
      return { ok: true };
    }),

  /** Sets one cell. `value: null` (or "") clears it. */
  setEntry: protectedProcedure
    .input(z.object({ rowId: z.string(), slot: z.number().int().min(0), value: z.string().max(500).nullable() }))
    .mutation(async ({ ctx, input }) => {
      const row = await assertRow(ctx.db, ctx.userId, input.rowId);
      const maxSlot = row.cadence === "WEEKLY" ? row.plan.weeks : row.plan.weeks * 7;
      if (input.slot >= maxSlot) throw new TRPCError({ code: "BAD_REQUEST", message: "SLOT_OUT_OF_RANGE" });
      const value = input.value?.trim() ?? "";
      if (row.kind === "NUMBER" && value !== "" && !Number.isFinite(Number(value))) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "NOT_A_NUMBER" });
      }
      const where = { rowId_slot: { rowId: input.rowId, slot: input.slot } };
      if (value === "" || (row.kind === "CHECK" && value !== "1" && value !== MISSED)) {
        await ctx.db.planEntry.deleteMany({ where: { rowId: input.rowId, slot: input.slot } });
        return { rowId: input.rowId, slot: input.slot, value: null };
      }
      return guard(() =>
        ctx.db.planEntry.upsert({
          where,
          create: { rowId: input.rowId, slot: input.slot, value },
          update: { value },
          select: { rowId: true, slot: true, value: true },
        }),
      );
    }),

  /** Today's due rows across all active plans — powers the dashboard checklist. */
  today: protectedProcedure.input(z.object({ today: ymd })).query(async ({ ctx, input }) => {
    const plans = await ctx.db.plan.findMany({
      where: { userId: ctx.userId, archived: false },
      select: {
        id: true,
        title: true,
        emoji: true,
        color: true,
        startDate: true,
        weeks: true,
        rows: { orderBy: { position: "asc" }, select: rowSelect },
      },
    });
    const active = plans
      .map((p) => ({ ...p, day: dayIndex(p.startDate, input.today) }))
      .filter((p) => p.day >= 0 && p.day < p.weeks * 7);
    const rowIds = active.flatMap((p) => p.rows.map((r) => r.id));
    const entries = rowIds.length
      ? await ctx.db.planEntry.findMany({ where: { rowId: { in: rowIds } }, select: { rowId: true, slot: true, value: true } })
      : [];
    const byKey = new Map(entries.map((e) => [`${e.rowId}:${e.slot}`, e.value]));
    const map = await slotsByKey(ctx.db, ctx.userId, active.flatMap((p) => p.rows.map((r) => r.scheduleKey)));
    const todayKey = (["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"] as const)[toDate(input.today).getUTCDay()];
    return active.map(({ rows, startDate, ...p }) => ({
      ...p,
      rows: withSchedule(rows, startDate, map)
        .filter((r) => r.cadence === "WEEKLY" || (r.weekdays & (1 << p.day % 7)) !== 0)
        .map(({ schedule, ...r }) => {
          const slot = r.cadence === "WEEKLY" ? Math.floor(p.day / 7) : p.day;
          const time = schedule.find((x) => x.day === todayKey) ?? null;
          return { ...r, slot, time, value: byKey.get(`${r.id}:${slot}`) ?? null };
        })
        // classes first by start time, then everything else in plan order
        .sort((a, b) => (a.time && b.time ? a.time.startTime.localeCompare(b.time.startTime) : 0)),
    }));
  }),
});
