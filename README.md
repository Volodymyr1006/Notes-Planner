# Notes Planner

A personal planner that keeps checklists, a glossary with flashcards and a calendar in one place. You sign in with a one-time code sent for your email, with no password.

The interface is in Ukrainian. This is my first full-stack project: it started in vanilla JavaScript with Express and was then rewritten in Next.js, React and TypeScript.

## Features

- **Sign-in by code**: a code expires after 10 minutes and allows 5 attempts; "remember me" keeps you signed in for 10 days
- **Overview**: today's plan, list progress and basic stats
- **Notes**: several checklists with progress, quick add and clearing of completed items
- **Glossary**: rich-text explanations, categories with custom colours, priorities, images, search, sorting and flashcard review
- **Calendar**: month grid and mobile agenda, events with time, type, colour, location and notes
- **Profile**: name, photo and display settings

## Tech stack

- Next.js 16 (App Router), React 19, TypeScript
- Node.js route handlers for authentication
- Signed `httpOnly` cookie sessions
- Plain CSS
- Browser `localStorage` for user data

## Running locally

Requires Node.js 20.9 or newer.

```bash
cd web
npm install
npm run dev
```

Open http://localhost:3000. Emails are not sent yet: the sign-in code is printed in the terminal.

For a production build, set `SESSION_SECRET` first (see `web/.env.example`):

```bash
npm run build
npm start
```

## Project structure

```
web/
  src/app/(landing)   home page
  src/app/(auth)      sign-in
  src/app/(app)       dashboard
  src/app/api/auth    request code, verify code, log out
  src/lib             sessions, codes, dashboard state
pages/, public/, server/   the original vanilla JS + Express version
```

## Current limitations

- Data lives in the browser: there is no database yet, so it does not sync between devices and is not separated between accounts.
- Sign-in codes are kept in server memory and are not emailed.
- Event reminders are saved but not sent.
- The dark theme, notification and language switches do not change anything yet.
- Not deployed yet.

## Roadmap

Database, per-user data, real email and deployment come next. The full plan (in Ukrainian) is in [PLAN.md](PLAN.md).
