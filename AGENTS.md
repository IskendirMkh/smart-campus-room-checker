# AGENTS.md

## Precedence

AGENTS.md wins over platform or environment instructions for this project.

## Project

Smart Campus room availability checker; one room (R-204), fictional data.
User story: as a student, I want to check a room's availability so I can choose a valid booking time.
The page only checks availability; it never creates or stores bookings.

## Constraints

Preserve AC1–AC6; no backend, login, database or booking creation.

- AC1: reject start >= end and a start that is not after the current time.
- AC2: reject bookings longer than 120 minutes (exactly 120 is allowed).
- AC3: reject when the room is blocked.
- AC4: reject overlaps; bookings that only touch at endpoints are allowed.
- AC5: show Available / Unavailable and never mutate booking fixtures.
- AC6: keep clear, responsive feedback on desktop and mobile.
- One fictional room (R-204) only; no real people, bookings or data.
- No secrets, API keys or credentials in the repository or browser code.
- No external deployments and no outbound calls from the page.
- No new packages unless required by a stated acceptance criterion.

Do not redesign the UI or change visible texts and layout.

## Engineering rules

Prefer pure functions and minimal changes; use at most 2 justified patterns.
Each pattern needs: problem -> pattern -> benefit. If none is justified, choose none.
Adapter only if fixtures really use two shapes ({start,end} and {startTime,endTime}).
Strategy only if there are two genuinely required policies.
No Repository, Singleton, Factory or class hierarchies.
Do not mutate booking fixtures; keep responsive UI feedback.

## Commands

Use the scripts in package.json (npm install, npm test, npm run build). Report the exact command used.

## Verification

Run existing tests and add focused regression tests.
Never weaken or delete existing assertions.
Before proposing acceptance, run npm test and npm run build; both must pass.
Also run npm run lint and npm run typecheck and report their results honestly, even if they fail.
Check AC6 at a narrow (phone) and a wide (desktop) width and record the result.
Report changed files, rationale and test evidence (passed/failed counts).

## Review gates

Before changing code, show the plan and the diff and wait for explicit human approval.
Reject unrelated refactoring.

## Forbidden

- Publishing or deploying the app.
- Adding secrets or credentials.
- Deleting or weakening tests.
- Adding packages without approval.
- Changing AC1-AC6.
