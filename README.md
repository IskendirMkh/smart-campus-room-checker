# Smart Campus Room Availability Checker

A small web page that checks if one fictional room (R-204) is free for a time slot.
It only checks availability. It never creates or stores bookings. All data is fictional.
Built with React, TypeScript, Vite and Tailwind. Tests use Vitest.

## Setup

Requires Node.js 18 or newer.

```
npm install
npm run dev
```

Open the address that Vite prints (usually http://localhost:5173).

## Checks

```
npm test            # unit tests (Vitest)
npm run typecheck   # TypeScript
npm run lint        # ESLint
npm run build       # production build
```

## Acceptance criteria

- AC1: start time is in the future.
- AC2: duration is > 0 and <= 120 minutes.
- AC3: overlapping bookings are unavailable.
- AC4: a blocked room is unavailable.
- AC5: the result is clear; bookings remain unchanged.
- AC6: invalid inputs show understandable feedback.

## Project rules

See AGENTS.md. No secrets, no deployment, no direct pushes to main: every change goes through an issue, a branch and a reviewed pull request.
