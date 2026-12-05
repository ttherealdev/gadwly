import { z } from "zod";
import { protectedProcedure, router } from "../trpc";
import { CALC_METHODS, MADHABS } from "@/shared/prayer";

const prefsInput = z
  .object({
    locale: z.enum(["ar", "en"]),
    latitude: z.number().min(-90).max(90).nullable(),
    longitude: z.number().min(-180).max(180).nullable(),
    cityLabel: z.string().max(80).nullable(),
    timezone: z.string().max(64).nullable(),
    calcMethod: z.enum(CALC_METHODS),
    madhab: z.enum(MADHABS),
    prayerReminderMin: z.number().int().min(0).max(60),
    prayerNotifyEnabled: z.boolean(),
    notifyFajr: z.boolean(),
    notifyDhuhr: z.boolean(),
    notifyAsr: z.boolean(),
    notifyMaghrib: z.boolean(),
    notifyIsha: z.boolean(),
    pomodoroNotifyEnabled: z.boolean(),
    dailyFocusGoalMin: z.number().int().min(10).max(960),
    notificationSoundOn: z.boolean(),
  })
  .partial();

export const preferencesRouter = router({
  get: protectedProcedure.query(({ ctx }) =>
    ctx.db.userPreference.upsert({
      where: { userId: ctx.userId },
      create: { userId: ctx.userId },
      update: {},
    }),
  ),

  update: protectedProcedure.input(prefsInput).mutation(({ ctx, input }) =>
    ctx.db.userPreference.upsert({
      where: { userId: ctx.userId },
      create: { userId: ctx.userId, ...input },
      update: input,
    }),
  ),
});
