"use client";
import { createAuthClient } from "better-auth/react";

// Same-origin by default; NEXT_PUBLIC_APP_URL only matters if the API is elsewhere.
export const authClient = createAuthClient({
  baseURL: typeof window === "undefined" ? process.env.NEXT_PUBLIC_APP_URL : window.location.origin,
});

export const { signIn, signOut, useSession } = authClient;
