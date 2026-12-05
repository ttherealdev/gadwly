import { z } from "zod";
import { protectedProcedure, router } from "../trpc";
import { guard } from "@/lib/trpc-errors";
import { creditFocusSession } from "../focus-credit";

/** Start of "today" in the caller's zone, given their UTC offset in minutes (Date#getTimezoneOffset). */
function startOfLocalDay(tzOffsetMin: number, daysAgo = 0) {
  const now = Date.now() - tzOffsetMin * 60_000;
  const d = new Date(now);
  d.setUTCHours(0, 0, 0, 0);
  return new Date(d.getTime() + tzOffsetMin * 60_000 - daysAgo * 86_400_000);
}

const tz = z.object({ tzOffset: z.number().int().min(-840).max(840).default(0) });

export const pomodoroRouter = router({
  start: protectedProcedure
    .input(
      z.object({
        id: z.uuid(),
        label: z.string().trim().max(80).optional(),
        focusMin: z.number().int().positive().max(240),
        breakMin: z.number().int().positive().max(60),
      }),
    )
    .mutation(({ ctx, input }) =>
      guard(() =>
        ctx.db.pomodoroSession.upsert({
          where: { id_userId: { id: input.id, userId: ctx.userId } },
          create: { ...input, userId: ctx.userId },
          update: {}, // idempotent replay
        }),
      ),
    ),

  finish: protectedProcedure
    .input(z.object({ id: z.string(), completed: z.boolean() }))
    .mutation(async ({ ctx, input }) => {
      const res = await ctx.db.pomodoroSession.updateMany({
        where: { id: input.id, userId: ctx.userId, endedAt: null },
        data: { completed: input.completed, endedAt: new Date() },
      });
      // Only the first finish of a completed session credits planner rows (idempotent on retries).
      const credited = res.count === 1 && input.completed ? await creditFocusSession(ctx.db, ctx.userId, input.id) : [];
      return { count: res.count, credited };
    }),

  /** Today's completed sessions + focus minutes, and per-day minutes for the last 7 days. */
  stats: protectedProcedure.input(tz).query(async ({ ctx, input }) => {
    const since = startOfLocalDay(input.tzOffset, 6);
    const today = startOfLocalDay(input.tzOffset);
    const sessions = await ctx.db.pomodoroSession.findMany({
      where: { userId: ctx.userId, completed: true, startedAt: { gte: since } },
      select: { focusMin: true, startedAt: true, label: true },
      orderBy: { startedAt: "desc" },
    });
    const days = Array.from({ length: 7 }, (_, i) => {
      const from = new Date(since.getTime() + i * 86_400_000);
      const to = new Date(from.getTime() + 86_400_000);
      const minutes = sessions
        .filter((s) => s.startedAt >= from && s.startedAt < to)
        .reduce((a, s) => a + s.focusMin, 0);
      return { date: from.toISOString(), minutes };
    });
    const todays = sessions.filter((s) => s.startedAt >= today);
    const labels = new Map<string, number>();
    for (const s of sessions) if (s.label) labels.set(s.label, (labels.get(s.label) ?? 0) + s.focusMin);
    return {
      todayCount: todays.length,
      todayMinutes: todays.reduce((a, s) => a + s.focusMin, 0),
      weekMinutes: sessions.reduce((a, s) => a + s.focusMin, 0),
      days,
      topLabels: [...labels.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([label, minutes]) => ({ label, minutes })),
      recent: sessions.slice(0, 8),
    };
  }),
});
