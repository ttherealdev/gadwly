import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { expo } from "@better-auth/expo";
import { db } from "@/lib/db";

const appUrl = process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_APP_URL;

export const auth = betterAuth({
  database: prismaAdapter(db, { provider: "postgresql" }),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: appUrl,
  // `gadwly://` is the mobile app's deep-link scheme: the OAuth callback
  // redirects there so the app can pick up the session.
  trustedOrigins: [appUrl, "gadwly://", ...(process.env.NODE_ENV !== "production" ? ["exp://", "exp://**"] : [])].filter(
    (o): o is string => Boolean(o),
  ),
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      prompt: "select_account",
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 60, // 60 days
    updateAge: 60 * 60 * 24,
    cookieCache: { enabled: true, maxAge: 5 * 60 },
  },
  advanced: { database: { joins: true } },
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          await db.userPreference.upsert({ where: { userId: user.id }, create: { userId: user.id }, update: {} });
        },
      },
    },
  },
  // nextCookies must stay last so it can set cookies on server-action responses.
  plugins: [expo(), nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
