# Salah Companion

A mobile companion for Qur’an reading, location-based prayer times, adhkar, and personal worship streaks.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/salah-companion` — Expo mobile app and local preference/progress storage
- `artifacts/api-server/src/routes` — API routes for Quran text and prayer times
- `lib/api-spec/openapi.yaml` — source of truth for the generated API client and validation schemas
- `artifacts/salah-companion/constants/colors.ts` and `lib/worship.ts` — theme and worship utilities

## Architecture decisions

- Worship streaks and the saved location stay in device storage; no account is required.
- The server retrieves Quran text from alquran.cloud and prayer times from Aladhan.
- Prayer quiet mode is an in-app reminder and does not change system audio.

## Product

The app provides a Quran reader with Arabic and English translation, prayer times calculated from the user's location, morning and evening adhkar tracking, a daily verse, and separate Fajr, verse, and adhkar streaks. Its sky background changes from daylight blue to evening and night tones based on local time.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

_Populate as you build — sharp edges, "always run X before Y" rules._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
