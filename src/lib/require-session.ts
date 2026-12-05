import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

/** One session lookup per request, shared by layouts and pages. */
export const getSession = cache(async () => auth.api.getSession({ headers: await headers() }));

/** Server-side guard for protected pages: redirects to the login page if signed out. */
export async function requireSession(locale: string) {
  const session = await getSession();
  if (!session) redirect(locale === "ar" ? "/login" : `/${locale}/login`);
  return session;
}
