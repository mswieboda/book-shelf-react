# CLAUDE.md

## What this repo is

**Shelf**, a personal reading-list app, built milestone by milestone. Work in progress.

- `PLAN.md`: roadmap, design decisions and milestone checklists (M0–M10 web app, B0–B7 backend, R0–R2 mobile app). The checkboxes are the source of truth for progress.
- `docs/ARCHITECTURE.md`: state, data layer and folder conventions
- `docs/API.md`: API contract
- `docs/BACKEND_SETUP.md`: backend install and daily commands
- `plan/`: design notes, including the component tree

## Decisions already made (don't re-litigate)

- **axios + a purpose-built data layer** (`queryCache`, `useApiQuery`, `useApiMutation` in M5–M6), **not TanStack Query**. It keeps caching, de-duping and invalidation explicit and dependencies light. A TanStack Query evaluation is in the backlog.
- Raw `fetch` is a backlog item.
- Libraries arrive per milestone: React Router (M7), Zustand (M8), react-error-boundary (M9). Vitest + Testing Library arrive in M3.3; tests are written with each feature, and M10 fills the gaps.
- **Mobile (`apps/mobile/`, from R0):** React Native Community CLI, **not Expo**. RN 0.88.x, TypeScript, function components, React Navigation 7, `StyleSheet`, Jest + React Native Testing Library. **Android only** for now. Copy code from web first; extract a root `shared/` only when duplication hurts.
- **Order:** R0 → R1 → M3.1 → M3.2 → M3.3 → R2 → M3.4 → M4 onwards.

## Setup facts

- **Layout:** `apps/web/` (React app), `apps/server/` (Node gateway), `services/reviews/` (Rails). Each has its own dependencies; there is no root `package.json` and no npm workspace. Run npm commands inside the app. `src/...` paths in the docs are relative to `apps/web/` unless they say otherwise.
- Vite 8, React 19, TypeScript, Tailwind v4.
- **MSW v3** (`src/mocks/`) fakes the backend in the browser until M3.2, when it's removed from the running app. After that it's for frontend tests only (`src/mocks/node.ts`, from M3.3). Latency is 0 under Vitest. Until it's removed, the start option is `onUnhandledFrame: 'bypass'` (v3 renamed it from `onUnhandledRequest`).
- Rule: app code never imports from `src/mocks/`; talk to it only over HTTP via axios.
- Simulated latency/failures: from M3.1, Express env vars `MOCK_LATENCY` and `MOCK_FAIL_RATE`; before that, localStorage `mock:latency` and `mock:failRate`. `POST /api/_reset` restores the seed data.
- **M3 is split into steps:** M3.1 Express API in memory, M3.2 Vite proxy + remove browser MSW, M3.3 `useShelf`, M3.4 Postgres + Prisma + soft delete. M3.1/M3.2 replace B1 and M3.4 replaces B2.
- **The rest of the backend = Part 2 of `PLAN.md` (B3–B7)**, done after the frontend core. Node 24 + Express 5 + TS + zod + pino + Prisma is the gateway/monolith (`apps/server/`). Reviews (rating + notes) gets extracted into **Rails 8 API + Grape** (`services/reviews/`). Postgres uses one database per service, and everything runs under Docker Compose. Soft delete with restore on re-add. Ruby outages: reads degrade, writes fail. GraphQL (Apollo Server + DataLoader) sits on the gateway next to REST. Don't re-litigate these choices.

## Conventions

- Commits are prefixed with their milestone: `"M1: ..."`.
- Tracked docs describe Shelf as a project in progress: plans, decisions and trade-offs, not tutorials.
