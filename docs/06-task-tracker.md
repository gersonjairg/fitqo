# Fitqo — Task Tracker

## Task Status

Legend: ⬜ Pending | 🟡 In Progress | ✅ Completed | ❌ Blocked

---

## Phase 0: Planning & Specs

| # | Task | Status | Notes |
|---|------|--------|-------|
| 0.1 | Define product vision | ✅ | docs/01-vision.md |
| 0.2 | Define MVP features | ✅ | docs/02-features-mvp.md |
| 0.3 | Define technical architecture | ✅ | docs/03-architecture.md |
| 0.4 | Define data models | ✅ | docs/04-data-models.md |
| 0.5 | Define user flows | ✅ | docs/05-user-flows.md |
| 0.6 | Define task tracker | ✅ | docs/06-task-tracker.md |

---

## Phase 1: Project Setup

| # | Task | Status | Notes |
|---|------|--------|-------|
| 1.1 | Create Next.js + TypeScript project | ✅ | Next.js 16 + App Router |
| 1.2 | Configure Tailwind + shadcn/ui | ✅ | Tailwind v4 + shadcn initialized |
| 1.3 | Configure PWA (manifest, service worker) | ✅ | Manifest + meta tags; icons in `public/icons` (192, 512, maskable, apple-touch) |
| 1.4 | Initialize Amplify Gen 2 | ✅ | Backend defined in amplify/ |
| 1.5 | Configure Auth (Cognito) | ✅ | Email login, email code verification; deployed to sandbox user pool |
| 1.6 | Configure Storage (S3) | ✅ | meal-photos, body-photos, share-cards |
| 1.7 | Define data schema in Amplify | ✅ | 7 models with owner auth |
| 1.8 | Initial deploy on Amplify Hosting | 🟡 | Staging (`develop`) live 2026-12-19, full stack via `amplify.yml`. Production (`main`) not connected yet |
| 1.9 | GitHub check for Amplify builds | ⬜ | GitHub Actions + OIDC read-only role; do when `main` is connected (classic Amplify posts no commit statuses) |

---

## Phase 2: Onboarding & Auth (F1)

| # | Task | Status | Notes |
|---|------|--------|-------|
| 2.1 | Welcome / landing screen | ✅ | Replaced by the marketing landing (9.9) |
| 2.2 | Email login | ✅ | Passwordless: single "Entra o crea tu cuenta" screen, 6-digit email code (Cognito EMAIL_OTP, Essentials tier, default Cognito sender: 50 emails/day). Replaced email + password 2026-12-22 |
| 2.3 | Google login | ✅ | Cognito hosted domain `fitqo-sandbox` / `fitqo-dev` / `fitqo` (prefix override in `amplify/backend.ts`), returns to `/auth/callback`. Secrets via `ampx sandbox secret` / Amplify console |
| 2.4 | Onboarding form | ✅ | Duolingo-style, one question per screen (name → sex → age → height → weight → exercise → job → goal → level), auto-advance on choices, numeric steppers |
| 2.5 | TDEE + macros calculation logic | ✅ | Mifflin-St Jeor formula |
| 2.6 | Results screen (your daily plan) | ✅ | Animated count-up macros display |
| 2.7 | Save profile to DynamoDB | ✅ | Saved on results "¡Empezar!" (`src/lib/data/profile.ts`, update-or-create). Name/email prefilled from Cognito |
| 2.8 | Post-login routing (onboarding vs dashboard by profile) | ✅ | Login → /dashboard, which redirects to /onboarding when there is no profile |
| 2.9 | Profile screen + sign out | ✅ | `/profile`: plan + data, "Actualizar mis datos" (onboarding prefilled from profile), sign out |
| 2.10 | Facebook login | ✅ | Same setup as Google. Meta app in development mode: only admins/testers until published (needs a privacy policy URL: `/privacidad`) |
| 2.11 | Face ID / fingerprint (passkeys) | ✅ | Cognito WebAuthn; relying party = localhost (sandbox) / `<branch>.<appId>.amplifyapp.com`. Enable prompt on dashboard, manage in Perfil → Seguridad. Passkeys break if the domain changes (9.8) |
| 2.12 | One account per email (link social identities) | ✅ | Pre sign-up Lambda links Google/Facebook to the native user (creates it if missing), then forces one redirect retry (`FITQO_LINKED_RETRY`) |

---

## Phase 3: Dashboard + AI Meals (F2)

| # | Task | Status | Notes |
|---|------|--------|-------|
| 3.1 | Main layout with bottom tab bar | ✅ | iOS-style tab bar with 5 tabs |
| 3.2 | Daily dashboard (day's macros) | ✅ | Real profile targets + today's meals/workouts (empty until 3.6); streaks show 0 until Phase 5 |
| 3.3 | Photo capture component (camera) | ✅ | Native picker (`<input type=file>`: camera or gallery); photo resized to 1024 px JPEG on the device (`src/lib/meals/image.ts`) |
| 3.4 | Lambda: analyze-meal (Gemini API) | ✅ | `analyzeMeal` query → Lambda → provider interface (`providers/`), Gemini fallback chain flash-lite → 3.8-flash → 3.5-flash. Verified in the sandbox with a real photo 2026-12-22 (free tier often overloaded: see CLAUDE.md). Needs `GEMINI_API_KEY` secret per environment |
| 3.5 | AI result screen + correction | ✅ | Real analysis: edit sheet (portion rescales macros), add/delete foods, meal type, no-food/busy/error states |
| 3.6 | Save meal to DynamoDB + photo to S3 | ✅ | `src/lib/data/meals.ts`: photo → `meal-photos/{identityId}/`, AI vs corrected foods kept apart. Verified end to end |
| 3.7 | Today's meals list on dashboard | ✅ | Mock meals displayed |
| 3.8 | Macro progress bars | ✅ | Colored bars per macro |
| 3.9 | Manual meal entry (no photo) | 🟡 | Same result screen, opens the add-food sheet; end-to-end test pending |
| 3.10 | View, correct and delete a saved meal | 🟡 | `/meals/[id]` from the dashboard rows: photo, foods, meal type; edits go to `correctedFoods`, delete removes the photo too. Test pending |
| 3.11 | Describe a food in text, AI estimates it | ✅ | `estimateFoods` query (same Lambda/provider): "2 tazas de arroz" → grams, calories, macros. First option in "Agregar alimento" |
| 3.12 | Frequent foods + log a meal again | 🟡 | "Tus frecuentes" in "Agregar alimento" (from the last 60 days of meals, one tap); "Registrar de nuevo hoy" on a saved meal. Repeat flow test pending |
| 3.13 | Nutrition label photo + servings ("comí 2 de 6 galletas") | ✅ | `readNutritionLabel` query (1600 px photo; per-serving values cross-checked against per-100 g). Amount in units / servings / grams. Products saved per user (`Product` model) and matched from the typed text ("2 galletas festival") |
| 3.14 | Barcode scan (Open Food Facts) | ⬜ | Optional: free, but Latin American coverage uncertain |
| 3.15 | Manage saved products | ✅ | `/profile/products` (from Perfil): correct or delete products saved from labels |
| 3.16 | Per-user daily AI cap | ✅ | 25 AI requests/day (photos, text, labels), day rolls over at midnight UTC-5; counted in `AiUsage` (only the Lambda can access it; failed AI calls are refunded). Client shows "Llegaste al límite de hoy" |

---

## Phase 4: Workout Logging (F3)

| # | Task | Status | Notes |
|---|------|--------|-------|
| 4.1 | Workout logging screen | ✅ | `/workouts/new`; edit/delete at `/workouts/[id]`; dashboard links to both |
| 4.2 | Visual muscle group selector | ✅ | Multi-select grid (9 groups incl. Abdomen); `type` = primary group |
| 4.3 | Duration, intensity, notes fields | ✅ | Slider + presets, 4-level intensity, notes; date Hoy/Ayer/other |
| 4.4 | Save workout to DynamoDB | ✅ | `src/lib/data/workouts.ts` (no schema change) |
| 4.5 | Monthly workout calendar | ✅ | Monday-first grid on the Gym tab, month stats, tap a day to filter |
| 4.6 | Workout history with filters | ✅ | Grouped by day, filter chips by muscle group |

---

## Phase 5: Streaks (F4)

| # | Task | Status | Notes |
|---|------|--------|-------|
| 5.1 | Streak calculation logic | ✅ | `src/lib/streaks/` (streaks, goals, messages): computed from history (no stored counters) |
| 5.2 | Visual streak component (counter) | ✅ | Dashboard "Tu racha" card: nutrition count, week strip, freezes, workout row; header badge always visible |
| 5.3 | Workout streak | ✅ | Weeks reaching the weekly goal in force that week (1–7, asked in onboarding, changed in Profile from next Monday); rest days don't break it |
| 5.4 | Nutrition streak | ✅ | Days with calories ±10% of target and protein ≥ 90% |
| 5.5 | Combined streak | ✅ | Dropped (2026-12-23): food is the main streak; freezes (1 per 7 days, max 2) instead |
| 5.6 | All-time best streak | ✅ | Best run shown when longer than the current one |
| 5.7 | Motivational messages at milestones | ✅ | Dashboard banner at 7/14/30/60/90/180/365 days and 4/8/12/26/52 weeks (dismissible) |
| 5.8 | Streak at risk alert | ✅ | In-app banner: nutrition after 17:00, workouts when the goal gets tight; no push yet |

---

## Phase 6: Body Tracking (F5)

| # | Task | Status | Notes |
|---|------|--------|-------|
| 6.1 | Weight logging | ✅ | `/progress/new` (date, weight prefilled with the last one), edit/delete at `/progress/[id]`; one record per day (`listBodyRecordsByOwnerAndDate`). Offers to update the plan when the weight differs from the profile |
| 6.2 | Body measurements logging | ✅ | Optional, by metabolic profile: men waist, neck, glutes; women waist, hips, neck (cm, with where to measure). The US Navy body-fat inputs (hips = glutes, one field). Chest/arm/leg fields unused |
| 6.3 | Photo capture (4 angles) | ✅ | Front/back/left/right, resized to 1080 px JPEG on the device, `body-photos/{identityId}/`; replaced/removed/deleted photos are removed from S3 (verified 2026-12-26) |
| 6.4 | Weight over time chart | ✅ | SVG line chart with crosshair tooltip (touch, mouse, arrow keys), 1/3 months/all; trend = least-squares slope over 4 weeks (kg/week, stable under 0.1) |
| 6.5 | Measurements chart | ✅ | Tiles with last value, change and sparkline; tapping one shows its chart |
| 6.6 | Side-by-side photo comparator | ✅ | "Antes y después": angle chips + two dates (default first and last) with the weight change |

---

## Phase 7: Smart Diet Adjustment (F6)

| # | Task | Status | Notes |
|---|------|--------|-------|
| 7.1 | Lambda: weekly-review | ⬜ | |
| 7.2 | Adjustment recommendation logic | ⬜ | |
| 7.3 | Weekly review screen | ⬜ | |
| 7.4 | Accept/reject new plan | ⬜ | |
| 7.5 | Adjustment history | ⬜ | |

---

## Phase 8: Basic Social (F7)

| # | Task | Status | Notes |
|---|------|--------|-------|
| 8.1 | Lambda: generate-share-card | ⬜ | |
| 8.2 | Generate streak image for sharing | ⬜ | |
| 8.3 | Share button (Web Share API) | ⬜ | |

---

## Phase 9: Polish & Launch

| # | Task | Status | Notes |
|---|------|--------|-------|
| 9.1 | Framer Motion animations | ⬜ | Screen transitions |
| 9.2 | Skeleton loaders | ✅ | Dashboard, profile, achievements, Gym (weekly card, history), settings lists |
| 9.3 | Optimistic updates | ⬜ | |
| 9.4 | Basic offline (service worker) | ⬜ | |
| 9.5 | General testing | ⬜ | |
| 9.6 | Performance audit (Lighthouse) | ⬜ | |
| 9.7 | Final deploy | ⬜ | |
| 9.8 | Custom domains (production + staging) | ⬜ | Replace `*.amplifyapp.com` URLs; approach TBD (Amplify custom domain + DNS/SSL) |
| 9.9 | Marketing landing page (mobile + desktop) | ✅ | `src/app/(marketing)/`: hero, AI, features, how it works, outcomes, install (QR on desktop), FAQ, developer credit in the footer (live GitHub avatar). Static, same domain as the app |
| 9.10 | App on desktop, stage 1 | ✅ | `(main)` content and tab bar centered in a `max-w-lg` column |
| 9.11 | App on desktop, stage 2 | ✅ | `SideNav` replaces the tab bar at `lg:`; two-column dashboard and meal screens; capture screen is a drag / paste / click drop zone on mouse devices (`pointer-fine:`); food editor is a centered dialog |
| 9.12 | Privacy notice | ✅ | `/privacidad` (Spanish, plain language): data kept, services (AWS, Gemini free tier may use content), user choices. Linked from the landing footer, Perfil and the capture screen. Contact is the developer's GitHub until there is an email |
| 9.13 | Illustrated UI (Fluent Emoji 3D + muscle map) | ✅ | `<Emoji>` draws Microsoft Fluent Emoji 3D (MIT, `public/emoji/`); artwork chosen by idea, objects over people; muscle groups use the SVG `MuscleIcon`. PR #29 (2026-12-26) |
| 9.14 | Profile redesign + Ajustes screen | ✅ | Header, "Tus logros", data tiles that edit one value with a calorie preview (`profileInputWith`), `/profile/settings` (products, questionnaire, privacy, Face ID, linked accounts, sign-out). Pickers are bottom sheets on mobile, centered dialogs on desktop. PR #30 |
| 9.15 | Inicio and Gym in titled sections | ✅ | `SectionHeader` (title, quick link, ⓘ for rules); "Tu día" (ring + macros), Comidas, Entreno, Racha; Gym: Esta semana, Tu mes, Historial. PR #31 |
| 9.16 | Profile photo | 🟡 | Google/Facebook `picture` imported once into `profile-photos/` (verified on sandbox 2026-12-26); upload/replace/remove and the photo in Inicio. PR #32. Upload from a phone not tested yet |

---

## Progress Summary

| Phase | Total Tasks | Completed | % |
|-------|------------|-----------|---|
| Phase 0: Planning | 6 | 6 | 100% |
| Phase 1: Setup | 9 | 7 | 78% |
| Phase 2: Onboarding | 12 | 12 | 100% |
| Phase 3: Dashboard + AI | 16 | 12 | 75% |
| Phase 4: Workouts | 6 | 6 | 100% |
| Phase 5: Streaks | 8 | 8 | 100% |
| Phase 6: Body Tracking | 6 | 6 | 100% |
| Phase 7: Diet Adjustment | 5 | 0 | 0% |
| Phase 8: Social | 3 | 0 | 0% |
| Phase 9: Polish | 16 | 8 | 50% |
| **Total** | **87** | **65** | **75%** |
