import { z } from "zod";
import { protectedProcedure, router } from "../trpc";
import { sendPushToUser } from "@/lib/push";

export const notificationsRouter = router({
  subscribe: protectedProcedure
    .input(
      z.object({
        endpoint: z.url(),
        keys: z.object({ p256dh: z.string().min(1), auth: z.string().min(1) }),
        userAgent: z.string().max(300).optional(),
      }),
    )
    .mutation(({ ctx, input }) => {
      const data = { userId: ctx.userId, p256dh: input.keys.p256dh, auth: input.keys.auth, userAgent: input.userAgent };
      return ctx.db.pushSubscription.upsert({
        where: { endpoint: input.endpoint },
        create: { endpoint: input.endpoint, ...data },
        update: data,
        select: { id: true },
      });
    }),

  unsubscribe: protectedProcedure.input(z.object({ endpoint: z.url() })).mutation(({ ctx, input }) =>
    ctx.db.pushSubscription.deleteMany({ where: { endpoint: input.endpoint, userId: ctx.userId } }),
  ),

  status: protectedProcedure.input(z.object({ endpoint: z.url().optional() })).query(async ({ ctx, input }) => {
    if (!input.endpoint) return { subscribed: false };
    const s = await ctx.db.pushSubscription.findUnique({ where: { endpoint: input.endpoint }, select: { userId: true } });
    return { subscribed: s?.userId === ctx.userId };
  }),

  sendTest: protectedProcedure.input(z.object({ locale: z.enum(["ar", "en"]).default("ar") })).mutation(async ({ ctx, input }) => {
    const sent = await sendPushToUser(ctx.userId, {
      title: input.locale === "ar" ? "تجربة الإشعارات 🔔" : "Test notification 🔔",
      body: input.locale === "ar" ? "الإشعارات تعمل بشكل صحيح." : "Notifications are working.",
      tag: "test-notification",
      url: "/gadwly",
    });
    return { ok: sent > 0 };
  }),
});
