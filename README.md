# Fitqo

AI-powered fitness & nutrition tracker (PWA) for Spanish-speaking users. Snap a meal or describe it, get calories and macros with AI, and track your progress against targets calculated from your profile.

> **Status:** in active development (~66 % of the [task tracker](docs/06-task-tracker.md)). Nutrition, workout logging and streaks are usable end to end; body tracking, diet adjustments and sharing are planned.

## Features

### Available
- **Sign-in without passwords** — email code, Google, Facebook, and passkeys (Face ID / fingerprint). One account per email.
- **Onboarding** — Duolingo-style questions; daily calories and macros from Mifflin-St Jeor × activity (+ job type), editable later.
- **Dashboard** — today's calories ring, macro bars and meals; two-column layout on desktop.
- **Log meals, many ways**
  - **Photo** → the AI detects each food with grams, calories and macros (drag, paste or pick a photo on desktop).
  - **Describe it** → "2 tazas de arroz y 1 huevo frito" → the AI estimates each food.
  - **Nutrition label photo** → exact per-serving values; say how much you ate in units, servings or grams ("2 de 6 galletas").
  - **Your products** (saved from labels, matched as you type), **your frequent foods**, **log a meal again**, or type the numbers by hand.
- **Saved meals** — open, correct (AI answer kept apart from your corrections) or delete them with their photo.
- **Workouts (Gym tab)** — pick the muscle groups, duration, intensity and notes; monthly calendar with stats and a history filtered by muscle group; edit or delete any workout.
- **Streaks** — main streak: nutrition days on target (calories ±10%, protein ≥ 90%), with freezes earned every 7 days; plus weeks reaching your workout goal (set in onboarding/profile, changes apply next week). Best runs, milestone messages and at-risk reminders.
- **Guards** — 25 AI requests per user per day; privacy notice at [`/privacidad`](src/app/(marketing)/privacidad/page.tsx).
- **Marketing landing** at `/` (mobile + desktop, install QR) and installable PWA.

### Planned
Body tracking (weight, measurements, photos) · weekly diet adjustments · social share cards. See [MVP features](docs/02-features-mvp.md).

## Tech stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16 (App Router), React, TypeScript, Tailwind CSS v4, shadcn/ui, Framer Motion, Montserrat |
| Backend | AWS Amplify Gen 2: Cognito (auth), AppSync + DynamoDB (data), S3 (photos), Lambda |
| AI | Google Gemini API via a provider interface (`amplify/functions/analyze-meal/providers/`), model fallback chain |
| Hosting / CI | Amplify Hosting: `develop` → staging, `main` → production (not connected yet) |
| Tests | Vitest + React Testing Library |

## Getting started

**Requirements:** Node.js 22 (`.nvmrc`; Node 25 breaks `ampx` and some tests), an AWS account with credentials configured, and a Gemini API key ([Google AI Studio](https://aistudio.google.com/apikey)).

```bash
nvm use 22
npm ci

# Secrets for your personal sandbox (prompts for each value)
npx ampx sandbox secret set GEMINI_API_KEY
npx ampx sandbox secret set GOOGLE_CLIENT_ID      # + GOOGLE_CLIENT_SECRET
npx ampx sandbox secret set FACEBOOK_CLIENT_ID    # + FACEBOOK_CLIENT_SECRET

# Deploy your sandbox backend (writes amplify_outputs.json)
npm run sandbox:once     # or `npm run sandbox` to redeploy on every change

# Run the app
npm run dev              # http://localhost:3000
```

Use the npm scripts instead of calling `npx ampx sandbox` directly: they preload `scripts/dns-fallback.cjs`, which works around flaky DNS for AWS endpoints.

### Useful commands

| Command | What it does |
|---------|--------------|
| `npm test` | Unit tests (run under Node 22) |
| `npx tsc --noEmit` / `npx tsc --noEmit -p amplify/tsconfig.json` | Type-check the app / the backend |
| `npx eslint src amplify/functions` | Lint (plain `npm run lint` also scans generated `.amplify/` output) |
| `npm run build` | Production build (must pass before committing) |

## Deployment

Every push to a connected branch runs `amplify.yml`: backend `ampx pipeline-deploy`, then `npm test` and `next build`. Each branch has its own backend and secrets (Amplify console → Hosting → Secrets: `GEMINI_API_KEY`, `GOOGLE_*`, `FACEBOOK_*`). Docs-only commits can end their subject with `[skip-cd]`.

Workflow: `feature/*` → PR to `develop` (staging) → PR to `main` (production).

## Project structure

```
amplify/
  auth/                 Cognito: email OTP, passkeys, Google/Facebook, pre sign-up trigger
  data/resource.ts      Schema: models + AI queries (analyzeMeal, estimateFoods, readNutritionLabel)
  functions/analyze-meal/  Lambda: prompts, parsing, providers/, daily AI cap
  storage/resource.ts   S3: per-user photo folders
src/
  app/(marketing)/      Landing and /privacidad (public, Spanish URLs)
  app/(auth)/           Login, onboarding
  app/(main)/           The app: dashboard, meals, profile… (behind AuthGuard)
  components/           UI by feature (meals, shared, landing, onboarding…)
  lib/                  Data access (lib/data), meal logic (lib/meals), utils, types
docs/                   Specs and task tracker
```

## Documentation

- [Product Vision](docs/01-vision.md)
- [MVP Features](docs/02-features-mvp.md)
- [Technical Architecture](docs/03-architecture.md)
- [Data Models](docs/04-data-models.md) — the source of truth is `amplify/data/resource.ts`
- [User Flows](docs/05-user-flows.md)
- [Task Tracker](docs/06-task-tracker.md)

## Conventions

- Code, comments and docs in English; **all user-facing text in Spanish**.
- Public URLs in Spanish (`/privacidad`, `#como-funciona`); app routes in English (`/dashboard`, `/meals`).
- Mobile-first, iOS-style UI (rounded cards, Montserrat).

## License

Private project.
