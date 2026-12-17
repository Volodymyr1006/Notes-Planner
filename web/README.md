# Notes Planner (Next.js + React + TypeScript)

Rewrite of the vanilla JS + Express app in the repository root.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000. The sign-in code is printed in the terminal.

For `npm run build` and `npm start`, set `SESSION_SECRET` (see `.env.example`).

## Structure

- `src/app/(landing)` – home page
- `src/app/(auth)` – sign-in by email code
- `src/app/(app)` – dashboard: overview, notes, glossary, calendar, profile
- `src/app/api/auth` – request code, verify code, log out
- `src/lib` – sessions, codes, dashboard state

## Current limits

- Notes, events and glossary are stored in `localStorage`; there is no database yet.
- Sign-in codes are kept in server memory and are not emailed.
- The UA/EN switch does not translate the interface yet.
