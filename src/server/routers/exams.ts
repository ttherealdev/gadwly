import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "../trpc";
import { guard } from "@/lib/trpc-errors";

const upsertInput = z.object({
  id: z.uuid(),
  label: z.string().trim().min(1).max(60),
  targetDate: z.coerce.date(),
});

export const examsRouter = router({
  list: protectedProcedure.query(({ ctx }) =>
    ctx.db.examTarget.findMany({
      where: { userId: ctx.userId },
      orderBy: { targetDate: "asc" },
      select: { id: true, label: true, targetDate: true },
    }),
  ),

  upsert: protectedProcedure.input(upsertInput).mutation(async ({ ctx, input }) => {
    const { id, ...data } = input;
    const labelKey = data.label.toLowerCase();
    return guard(() =>
      ctx.db.examTarget.upsert({
        where: { id_userId: { id, userId: ctx.userId } },
        create: { id, ...data, labelKey, userId: ctx.userId },
        update: { ...data, labelKey },
      }),
    ).catch((e) => {
      if (e instanceof TRPCError && e.code === "CONFLICT") {
        throw new TRPCError({ code: "CONFLICT", message: "DUPLICATE_EXAM" });
      }
      throw e;
    });
  }),

  delete: protectedProcedure.input(z.object({ id: z.string() })).mutation(({ ctx, input }) =>
    guard(() => ctx.db.examTarget.delete({ where: { id_userId: { id: input.id, userId: ctx.userId } } })),
  ),
});
