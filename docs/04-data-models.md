# Fitqo — Data Models

## Amplify Gen 2 Schema

All user models use owner-based authorization (each user can only see their own data).

> **Source of truth:** `amplify/data/resource.ts`. The models below were the original spec; the built
> ones differ slightly (e.g. no explicit `userId`/`belongsTo`: Amplify's `owner` field links records to
> the user). Built so far: `UserProfile`, `Meal`, `Product`, `AiUsage`, plus the AI custom types
> `FoodEstimate`, `MealAnalysis` and `NutritionLabel`.

---

## UserProfile

User profile with physical data and goals.

```typescript
UserProfile: a.model({
  // Personal data
  name: a.string().required(),
  email: a.string().required(),
  age: a.integer().required(),
  sex: a.enum(['male', 'female']),

  // Physical data
  weight: a.float().required(),          // kg
  height: a.float().required(),          // cm

  // Activity
  activityLevel: a.enum(['sedentary', 'light', 'moderate', 'active', 'very_active']),
  jobType: a.enum(['office', 'mixed', 'physical']),

  // Goal
  goal: a.enum(['deficit', 'maintenance', 'surplus']),
  deficitLevel: a.enum(['light', 'moderate']),   // -300 or -500 kcal
  surplusLevel: a.enum(['light', 'moderate']),   // +300 or +500 kcal

  // Calculated macros (TDEE result)
  targetCalories: a.integer(),
  targetProtein: a.float(),              // grams
  targetCarbs: a.float(),               // grams
  targetFat: a.float(),                 // grams

  // Settings
  weeklyReviewInterval: a.integer().default(4),  // weeks between reviews
  streakReminderEnabled: a.boolean().default(true),
  workoutGoals: a.json(), // weekly workout goal history [{ from: Monday, goal 1-7 }]; changes apply next week

  // Relations
  meals: a.hasMany('Meal', 'userId'),
  workouts: a.hasMany('Workout', 'userId'),
  bodyRecords: a.hasMany('BodyRecord', 'userId'),
  weeklyReviews: a.hasMany('WeeklyReview', 'userId'),
}).authorization(allow => [allow.owner()])
```

---

## Meal

Record of each meal with photo and macros.

```typescript
Meal: a.model({
  userId: a.id().required(),
  user: a.belongsTo('UserProfile', 'userId'),

  // Photo
  photoKey: a.string(),                  // S3 key
  photoUrl: a.string(),                  // temporary URL

  // Meal data
  mealType: a.enum(['breakfast', 'lunch', 'dinner', 'snack']),
  date: a.date().required(),
  time: a.time(),

  // AI-detected foods
  detectedFoods: a.json(),               // [{name, grams, calories, protein, carbs, fat}]

  // Total macros (summed)
  totalCalories: a.integer(),
  totalProtein: a.float(),
  totalCarbs: a.float(),
  totalFat: a.float(),

  // User correction
  wasCorrected: a.boolean().default(false),
  correctedFoods: a.json(),              // if corrected, the final foods

  // Final macros (corrected or estimated)
  finalCalories: a.integer(),
  finalProtein: a.float(),
  finalCarbs: a.float(),
  finalFat: a.float(),
}).authorization(allow => [allow.owner()])
```

---

## Workout

Record of each training session.

```typescript
Workout: a.model({
  userId: a.id().required(),
  user: a.belongsTo('UserProfile', 'userId'),

  date: a.date().required(),
  time: a.time(),

  // Workout type
  type: a.enum([
    'chest',
    'back',
    'legs',
    'shoulders',
    'arms',
    'cardio',
    'full_body',
    'other'
  ]),

  // Details
  muscleGroups: a.string().array(),      // groups picked in the UI (type values + 'core'); type = primary one
  duration: a.integer(),                  // minutes
  notes: a.string(),                     // free-form user notes

  // Perceived intensity
  intensity: a.enum(['light', 'moderate', 'hard', 'extreme']),
}).authorization(allow => [allow.owner()])
```

---

## BodyRecord

Periodic record of weight, measurements, and body photos.

```typescript
BodyRecord: a.model({
  userId: a.id().required(),
  user: a.belongsTo('UserProfile', 'userId'),

  date: a.date().required(),

  // Weight
  weight: a.float().required(),          // kg

  // Measurements (optional, in cm)
  chest: a.float(),
  waist: a.float(),
  hips: a.float(),
  armLeft: a.float(),
  armRight: a.float(),
  legLeft: a.float(),
  legRight: a.float(),

  // Photos (S3 keys)
  photoFront: a.string(),
  photoBack: a.string(),
  photoLeft: a.string(),
  photoRight: a.string(),

  // Notes
  notes: a.string(),
}).authorization(allow => [allow.owner()])
```

---

## WeeklyReview

Periodic automated review with diet adjustment recommendation.

```typescript
WeeklyReview: a.model({
  userId: a.id().required(),
  user: a.belongsTo('UserProfile', 'userId'),

  // Evaluated period
  weekNumber: a.integer(),
  startDate: a.date().required(),
  endDate: a.date().required(),

  // Period metrics
  avgCalories: a.integer(),              // daily average consumed
  avgProtein: a.float(),
  avgCarbs: a.float(),
  avgFat: a.float(),
  adherencePercent: a.float(),           // % of days on target
  workoutCount: a.integer(),             // workouts in the period
  weightStart: a.float(),               // weight at period start
  weightEnd: a.float(),                 // weight at period end
  weightChange: a.float(),              // difference

  // Recommendation
  recommendation: a.enum(['maintain', 'reduce', 'increase']),
  newTargetCalories: a.integer(),
  newTargetProtein: a.float(),
  newTargetCarbs: a.float(),
  newTargetFat: a.float(),
  recommendationReason: a.string(),      // human-readable explanation

  // User response
  accepted: a.boolean(),
  acceptedAt: a.datetime(),
}).authorization(allow => [allow.owner()])
```

---

## DailyLog

Computed daily summary (dashboard cache).

> **Not used yet (2026-12-23):** the dashboard sums the day's meals directly; see the Streak note below.

```typescript
DailyLog: a.model({
  userId: a.id().required(),
  date: a.date().required(),

  // Macros consumed during the day
  totalCalories: a.integer(),
  totalProtein: a.float(),
  totalCarbs: a.float(),
  totalFat: a.float(),

  // Daily targets
  targetCalories: a.integer(),
  targetProtein: a.float(),
  targetCarbs: a.float(),
  targetFat: a.float(),

  // Status
  mealsCount: a.integer(),
  didWorkout: a.boolean().default(false),
  macrosOnTarget: a.boolean().default(false),  // within +-10% margin

  // Streaks
  currentWorkoutStreak: a.integer().default(0),
  currentNutritionStreak: a.integer().default(0),
  currentCombinedStreak: a.integer().default(0),
}).authorization(allow => [allow.owner()])
```

---

## Streak

Historical streak record (for records and achievements).

> **Not used yet (2026-12-23):** streaks are computed on the client from Meal and Workout history (`src/lib/streaks/`), so edits and back-dated entries never leave stored counters out of sync. Nutrition is the main streak (days on target, with freezes earned every 7 days, max 2). The workout streak counts weeks reaching the goal in force that week (`UserProfile.workoutGoals`), not consecutive days. Persist here only if history gets too large to scan.

```typescript
Streak: a.model({
  userId: a.id().required(),

  type: a.enum(['workout', 'nutrition', 'combined']),

  // Current streak
  currentCount: a.integer().default(0),
  currentStartDate: a.date(),

  // All-time best streak
  bestCount: a.integer().default(0),
  bestStartDate: a.date(),
  bestEndDate: a.date(),

  // Milestones reached
  milestones: a.json(),                  // [7, 14, 30, 60, 90] days reached
}).authorization(allow => [allow.owner()])
```

---

## Product (built)

A packaged product the user logged from its nutrition label, reused with exact values. Values are for
ONE serving as printed on the label.

```typescript
Product: a.model({
  name: a.string().required(),
  servingGrams: a.float().required(),   // e.g. 50
  unitName: a.string(),                 // countable unit: "galleta"
  unitsPerServing: a.float(),           // e.g. 6
  calories: a.float().required(),
  protein: a.float().required(),
  carbs: a.float().required(),
  fat: a.float().required(),
  lastUsedAt: a.datetime(),
}).authorization(allow => [allow.owner()])
```

## AiUsage (built)

Daily AI request counter per user (`id` = `<cognito sub>#YYYY-MM-DD`, day in UTC-5). Only the
analyze-meal Lambda can read or write it (schema-level `allow.resource`); the model rule is a group no
user belongs to, so users cannot reset their count.

```typescript
AiUsage: a.model({
  count: a.integer().required(),
}).authorization(allow => [allow.groups(['admins'])])
```

