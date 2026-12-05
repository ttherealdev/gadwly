# جدولي (Gadwly)

An Arabic-first planner for students: weekly plans (Week 1, Week 2, …) to
track prayers, lessons, subjects and habits, plus offline prayer times with
the adhan, a Pomodoro focus timer, exam countdowns and stats. Web app
(Next.js) and a native mobile app (Expo) share one API.

Arabic (RTL) is the default at `/`, and English is at `/en`.

## What's inside

| Area | Highlights |
| --- | --- |
| **Planner** (`/gadwly/planner`) | Plans with a start date and N weeks. Each row is a ✓ check, text, or number (with a goal and unit). Rows are daily (with chosen weekdays) or weekly. Sections: Prayers, Lessons, Subjects, Habits, Tasks. Prayer rows show that day's prayer time under the label. Three views: **Day** (phones), **Week** (7-day grid), and **All weeks** (Week 1…N matrix). Also templates, streaks, duplicate to next period, and archive. |
| **Today** (`/gadwly`) | Every row due today across your plans, tickable in place. Next prayer countdown, focus progress, next exam and today's timetable. |
| **Prayer** (`/gadwly/prayer`) | [adhan-js](https://github.com/batoulapps/adhan-js): calculated on the device, no API, works offline. 12 calculation methods, Shafi/Hanafi Asr, Hijri date, 7-day table, and a live Qibla compass. The full adhan plays while the app is open. |
| **Focus** (`/gadwly/focus`) | Wall-clock Pomodoro (survives reloads and sleep): focus, short and long breaks, auto-start, generated ambient sounds, zen fullscreen, a daily goal ring, and quick labels. |
| **Timetable / Exams / Stats / Settings** | Weekly fixed slots, exam countdowns, a 7-day focus chart with top subjects and plan progress, and theme/language/notifications/location settings. |
| **Mobile app** (`mobile/`) | Expo SDK 58 + Expo Router. Google login through the system browser (better-auth Expo plugin). The adhan is **scheduled locally on the phone**, so it rings on time with the app closed and offline, using a custom sound and Android channel. |

## Stack

- **Next.js 16** (App Router, Cache Components / partial prerendering, Turbopack)
- **tRPC 11** with the new `@trpc/tanstack-react-query` integration and TanStack Query 5
- **Prisma 7** (TypeScript client, `@prisma/adapter-pg` driver adapter, no Rust engine at runtime) on Postgres
- **better-auth** (Google OAuth, plus the Expo plugin for the mobile app)
- **next-intl 4**: typed messages (`src/global.d.ts`), ICU plurals, Arabic default with no browser-language redirect
- **Tailwind CSS 4** and Base UI primitives, with light/dark themes
- `src/shared/` holds pure TypeScript (prayer engine, planner math, templates) imported by the server, the web app **and** the mobile app

## Getting started (web)

```bash
bun install
cp .env.example .env          # DATABASE_URL, BETTER_AUTH_SECRET, Google OAuth, VAPID…
bunx prisma migrate deploy    # fresh database
bun run dev
```

Google OAuth: create a **Web application** client and add the redirect URI
`http://localhost:3000/api/auth/callback/google` (and your production URL).

### Upgrading an existing database (from the previous version)

The old `init` migration never matched the real schema (tables were created
with `db push`), so the migration history was rebuilt:

```bash
# Once: mark the baseline (= the old schema you already have) as applied
bunx prisma migrate resolve --applied 0_baseline
# Then apply the upgrade: planner tables, adhan-js prefs, notification log
bunx prisma migrate deploy
```

The upgrade keeps your data. It maps the old Aladhan method number to the
matching adhan-js method and removes the dead Android FCM tokens from the old
Capacitor app.

### Adhan notifications on the web

1. Generate VAPID keys with `bunx web-push generate-vapid-keys` and set them in `.env`.
2. Set `CRON_SECRET`, then call `GET /api/cron/prayer-check` with
   `Authorization: Bearer $CRON_SECRET` **every minute** (for example with cron-job.org).
   `.github/workflows/prayer-cron.yml` is a 5-minute backup. Missed minutes are
   tolerated (a 10-minute window) and duplicates are prevented by `notification_log`.
3. Users enable push in **Settings → Notifications**. While a tab is open, the full adhan plays.

## Mobile app

```bash
cd mobile
bun install
cp .env.example .env              # EXPO_PUBLIC_API_URL=https://your-deployment
bunx expo run:android             # dev build (native modules need a dev build, not Expo Go)
# or in the cloud:
bunx eas-cli build -p android --profile preview
```

- Login: add `gadwly://` to better-auth `trustedOrigins` (already done in
  `src/lib/auth.ts`). No SHA-1 or Android OAuth client is needed, because sign-in
  happens in the browser against the same web OAuth client.
- Notifications: the `adhan_v2` channel uses `assets/sounds/adhan.wav`. Prayers for the
  next 6 days are scheduled locally and refreshed every time the app opens or
  settings change.
- Icons and splash come from `assets/brand/` (SVG source) and are exported to
  `mobile/assets/images/` and `public/icons/`.

## Scripts

| Command | |
| --- | --- |
| `bun run dev` / `build` / `start` | Next.js |
| `bun run typecheck` / `lint` | TypeScript, ESLint |
| `bun run db:migrate` / `db:deploy` / `db:studio` | Prisma |
| `cd mobile && bun run typecheck` | Mobile typecheck |

## Credits

The adhan recording is "Beautiful adhan" (CC0) from Wikimedia Commons. See
`public/sounds/CREDITS.md`.
