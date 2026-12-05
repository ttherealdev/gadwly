import { createAuthClient } from "better-auth/react";
import { expoClient } from "@better-auth/expo/client";
import * as SecureStore from "expo-secure-store";
import { API_URL } from "./config";

/**
 * Google sign-in runs in the system browser against the same better-auth
 * server as the website, then deep-links back via `gadwly://`. No native
 * Google SDK or SHA-1 fingerprint setup needed — this is what makes login
 * reliable compared to the old Capacitor app.
 */
export const authClient = createAuthClient({
  baseURL: API_URL,
  plugins: [
    expoClient({
      scheme: "gadwly",
      storagePrefix: "gadwly",
      storage: SecureStore,
    }),
  ],
});
