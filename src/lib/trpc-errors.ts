import { Prisma } from "@/generated/prisma/client";
import { TRPCError } from "@trpc/server";

/** Maps Prisma's known errors to tRPC codes; never forwards raw DB messages. */
export function toTRPCError(e: unknown): TRPCError {
  if (e instanceof TRPCError) return e;
  if (e instanceof Prisma.PrismaClientKnownRequestError) {
    if (e.code === "P2025") return new TRPCError({ code: "NOT_FOUND", message: "NOT_FOUND" });
    if (e.code === "P2002") return new TRPCError({ code: "CONFLICT", message: "DUPLICATE" });
  }
  console.error("[trpc]", e);
  return new TRPCError({ code: "INTERNAL_SERVER_ERROR", cause: e });
}

/** Wraps a resolver so every thrown error goes through toTRPCError. */
export async function guard<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    throw toTRPCError(e);
  }
}
