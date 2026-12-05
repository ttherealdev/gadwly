/** API origin of the Next.js app (set EXPO_PUBLIC_API_URL; see eas.json / .env). */
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? "https://gadwly.vercel.app").replace(/\/$/, "");
