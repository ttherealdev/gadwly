import { z } from "zod";
import { protectedProcedure, router } from "../trpc";
import { guard } from "@/lib/trpc-errors";

const categoryEnum = z.enum(["CENTER", "STUDY", "PROJECT", "SPORT", "REST"]);
const dayEnum = z.enum(["SAT", "SUN", "MON", "TUE", "WED", "THU", "FRI"]);
const statusEnum = z.enum(["PLANNED", "IN_PROGRESS", "DONE"]);
const time = z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/);

const upsertInput = z.object({
  id: z.uuid(),
  day: dayEnum,
  title: z.string().trim().min(1).max(120),
  category: categoryEnum,
  startTime: time,
  endTime: time,
  status: statusEnum.default("PLANNED"),
  notes: z.string().max(2000).optional(),
  color: z.string().max(20).optional(),
});

export const scheduleRouter = router({
  list: protectedProcedure.query(({ ctx }) =>
    ctx.db.scheduleItem.findMany({
      where: { userId: ctx.userId },
      orderBy: [{ day: "asc" }, { startTime: "asc" }],
      select: { id: true, day: true, title: true, category: true, startTime: true, endTime: true, status: true, notes: true },
    }),
  ),

  upsert: protectedProcedure.input(upsertInput).mutation(({ ctx, input }) => {
    const { id, ...data } = input;
    return guard(() =>
      ctx.db.scheduleItem.upsert({
        where: { id_userId: { id, userId: ctx.userId } },
        create: { id, ...data, userId: ctx.userId },
        update: data,
      }),
    );
  }),

  updateStatus: protectedProcedure
    .input(z.object({ id: z.string(), status: statusEnum }))
    .mutation(({ ctx, input }) =>
      guard(() =>
        ctx.db.scheduleItem.update({
          where: { id_userId: { id: input.id, userId: ctx.userId } },
          data: { status: input.status },
        }),
      ),
    ),

  /** Weekly reset: put every item back to PLANNED. */
  resetStatuses: protectedProcedure.mutation(({ ctx }) =>
    ctx.db.scheduleItem.updateMany({ where: { userId: ctx.userId }, data: { status: "PLANNED" } }),
  ),

  delete: protectedProcedure.input(z.object({ id: z.string() })).mutation(({ ctx, input }) =>
    guard(() => ctx.db.scheduleItem.delete({ where: { id_userId: { id: input.id, userId: ctx.userId } } })),
  ),
});
