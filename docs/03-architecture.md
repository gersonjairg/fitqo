# Fitqo — Technical Architecture

## Stack

| Layer | Technology | Justification |
|-------|-----------|---------------|
| Frontend | Next.js 16 + TypeScript | PWA-friendly, SSR, App Router |
| Styling | Tailwind CSS + shadcn/ui | Fast, ready-made components, great design |
| Animations | Framer Motion | Smooth native-like transitions |
| Backend | AWS Amplify Gen 2 | All-in-one: auth, db, storage, hosting |
| Database | DynamoDB (via Amplify) | Fast, serverless, auto-scaling |
| Authentication | Amazon Cognito (via Amplify) | Email/Google login, free up to 50K users |
| Storage | Amazon S3 (via Amplify) | Meal and body progress photos |
| Functions | AWS Lambda (via Amplify) | Backend logic, AI API calls |
| AI / Vision | Google Gemini API | Meal photo analysis, generous free tier |
| PWA | next-pwa / Serwist | Service worker, installable, basic offline |

## Architecture Diagram

```
┌─────────────────────────────────────────┐
│          Client (PWA - Next.js)          │
│                                         │
│  ┌──────────┐ ┌──────────┐ ┌─────────┐  │
│  │Dashboard │ │ Camera/  │ │Workout  │  │
│  │+ Streaks │ │ Photos   │ │  Log    │  │
│  └────┬─────┘ └────┬─────┘ └────┬────┘  │
│       │             │            │       │
└───────┼─────────────┼────────────┼───────┘
        │             │            │
        ▼             ▼            ▼
┌─────────────────────────────────────────┐
│          AWS Amplify Gen 2              │
│                                         │
│  ┌─────────┐  ┌──────────┐  ┌────────┐  │
│  │ Cognito │  │ AppSync  │  │   S3   │  │
│  │ (Auth)  │  │ (GraphQL)│  │(Photos)│  │
│  └─────────┘  └────┬─────┘  └────────┘  │
│                    │                     │
│               ┌────▼─────┐               │
│               │ DynamoDB │               │
│               │  (Data)  │               │
│               └──────────┘               │
│                                         │
│  ┌──────────────────────────────────┐    │
│  │      Lambda Functions            │    │
│  │                                  │    │
│  │  ├── analyze-meal (AI, built)    │    │
│  │  ├── weekly-review (planned)     │    │
│  │  └── generate-share-card (plan.) │    │
│  └──────────────────────────────────┘    │
└──────────────────┬──────────────────────┘
                   │
                   ▼
        ┌─────────────────┐
        │  Gemini API     │
        │  (Vision AI)    │
        └─────────────────┘
```

## AI meal analysis (as built)

One Lambda, `amplify/functions/analyze-meal/`, serves three AppSync queries (all require a signed-in user):

| Query | Input | Output |
|-------|-------|--------|
| `analyzeMeal` | meal photo (base64, resized to 1024 px on the device) | foods with grams, kcal, macros |
| `estimateFoods` | text ("2 tazas de arroz") | foods with grams, kcal, macros |
| `readNutritionLabel` | label photo (1600 px) | one serving: grams, unit ("6 galletas"), kcal, macros |

- Photos travel in the request, so the Lambda needs no S3 access and only sees the caller's photo. The app uploads the meal photo to S3 itself when the meal is saved.
- **Provider interface** (`providers/`): Gemini today, via plain `fetch`. `AI_MODEL` in `resource.ts` is a fallback chain tried on 429/5xx/timeouts within 25 s (AppSync stops at 30 s). Adding a provider = one file + a case in `providers/index.ts`.
- **Daily cap**: 25 requests per user per day, counted in the `AiUsage` model through the data API with the function's own IAM role (`resourceGroupName: "data"`). Failed AI calls are refunded.
- Stable error codes for the client: `AI_RATE_LIMITED` (provider busy), `AI_DAILY_LIMIT`.
- TDEE is calculated on the client (`src/lib/utils/tdee.ts`), not in a Lambda.

## AWS Services & Free Tier

| Service | Use in Fitqo | Free Tier |
|---------|-------------|-----------|
| Amplify Hosting | PWA deployment | 5GB storage, 15GB transfer/month |
| Cognito | User authentication | 50,000 MAU free (always) |
| DynamoDB | User, meal, workout data | 25GB storage, 25 WCU/RCU (always) |
| S3 | Meal and progress photos | 5GB (12 months) |
| Lambda | Backend functions | 1M invocations/month (always) |
| AppSync | GraphQL API | 250K queries/month (12 months) |
| CloudWatch | Logs and monitoring | 5GB logs (always) |

## Project Structure

```
fitqo/
├── docs/                        # Documentation and specs
├── src/
│   ├── app/                     # Next.js App Router
│   │   ├── (auth)/              # Login/register pages
│   │   ├── (main)/              # Main pages (authenticated)
│   │   │   ├── dashboard/       # Home + streaks
│   │   │   ├── meals/           # Meal logging
│   │   │   ├── workouts/        # Workout logging
│   │   │   ├── progress/        # Body tracking
│   │   │   ├── diet/            # Diet plan + adjustments
│   │   │   └── profile/         # Profile and settings
│   │   ├── layout.tsx
│   │   └── page.tsx             # Landing / redirect
│   ├── components/
│   │   ├── ui/                  # shadcn/ui components
│   │   ├── meals/               # Meal components
│   │   ├── workouts/            # Workout components
│   │   ├── progress/            # Progress components
│   │   ├── streaks/             # Streak components
│   │   └── shared/              # Shared components
│   ├── lib/
│   │   ├── utils/               # Utilities (TDEE calculations, etc.)
│   │   ├── hooks/               # Custom hooks
│   │   └── types/               # TypeScript types
│   └── styles/
│       └── globals.css
├── amplify/
│   ├── auth/
│   │   └── resource.ts          # Cognito config
│   ├── data/
│   │   └── resource.ts          # DynamoDB schema
│   ├── storage/
│   │   └── resource.ts          # S3 config
│   └── functions/
│       ├── analyze-meal/        # Lambda: photo/text/label → macros (built)
│       ├── weekly-review/       # Lambda: weekly review
│       └── generate-share-card/ # Lambda: share image
├── public/
│   ├── manifest.json            # PWA manifest
│   ├── icons/                   # App icons
│   └── sw.js                    # Service worker
├── package.json
├── next.config.ts
├── tailwind.config.ts
└── tsconfig.json
```

## Performance Considerations (Fast & Friendly App)

1. **Optimistic updates** — UI responds instantly, syncs with backend in background
2. **Image optimization** — next/image for photos, compression before uploading to S3
3. **Skeleton loaders** — animated skeletons while data loads
4. **Prefetch** — preload pages the user is likely to visit
5. **Cache** — service worker for basic offline and instant loading
6. **Animations** — Framer Motion for screen transitions (60fps)
7. **Code splitting** — only load JS for the current page
