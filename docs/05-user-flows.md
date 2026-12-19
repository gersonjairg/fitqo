# Fitqo — User Flows

## Flow 1: Onboarding (First Time)

```
[Welcome Screen]
  "Welcome to Fitqo"
  [Get Started]
       │
       ▼
[Login / Register]
  Email + password  /  Google
       │
       ▼
[Verify Email]  (register only)
  6-digit code sent by Cognito
  [Verify]  /  [Resend code]
  → auto sign-in
       │
       ▼
[Step 1: Basic Info]
  Name, age, sex
  [Next]
       │
       ▼
[Step 2: Physical Data]
  Weight (kg), Height (cm)
  [Next]
       │
       ▼
[Step 3: Activity]
  Activity level (visual selector with icons)
  Job type (office / mixed / physical)
  [Next]
       │
       ▼
[Step 4: Goal]
  What do you want to achieve?
  [Lose fat]  [Maintain]  [Build muscle]
  If deficit/surplus: Aggressive or moderate?
       │
       ▼
[Results Screen]
  "Your daily plan:"
  2,200 kcal
  160g protein
  220g carbs
  73g fat
  [Start my journey]
       │
       ▼
[Main Dashboard]
```

---

## Flow 2: Log Meal with Photo

```
[Dashboard]
  Tap "+" or "Log meal" button
       │
       ▼
[Meal Type Selector]
  Breakfast / Lunch / Dinner / Snack
       │
       ▼
[Camera]
  Take photo  /  Select from gallery
       │
       ▼
[Loading - Analyzing...]
  Skeleton + animation while AI processes
  (target: < 5 seconds)
       │
       ▼
[AI Result]
  Photo at top
  Detected foods list:
  ┌────────────────────────────────────┐
  │ White rice       150g   195 kcal  │ [edit]
  │ Chicken breast   120g   198 kcal  │ [edit]
  │ Mixed salad       80g    15 kcal  │ [edit]
  │                                    │
  │ + Add food                         │
  ├────────────────────────────────────┤
  │ Total: 408 kcal                    │
  │ P: 42g  C: 35g  F: 8g             │
  └────────────────────────────────────┘
  [Confirm] [Correct]
       │
       ├── If confirms ──▶ Saved, back to dashboard
       │
       └── If corrects ──▶ Edit grams/foods
                              │
                              ▼
                         [Save correction]
                              │
                              ▼
                         [Updated dashboard]
```

---

## Flow 3: Manual Meal Entry (No Photo)

```
[Dashboard]
  Tap "+" → "Log without photo"
       │
       ▼
[Meal Type Selector]
  Breakfast / Lunch / Dinner / Snack
       │
       ▼
[Search Food]
  Search field: "rice"
  Database results
       │
       ▼
[Select + Portion]
  White rice — How many grams? [150]
  [Add another]  [Done]
       │
       ▼
[Summary]
  Total macros
  [Confirm]
       │
       ▼
[Updated dashboard]
```

---

## Flow 4: Log Workout

```
[Dashboard]
  Tap "Log workout"
       │
       ▼
[Workout Type]
  Visual grid with icons:
  [Chest] [Back] [Legs] [Shoulders]
  [Arms] [Cardio] [Full Body] [Other]
       │
       ▼
[Details]
  Duration: [60 min] (slider)
  Intensity: Light / Moderate / Hard / Extreme
  Notes (optional): "Bench press 80kg x 8..."
  [Save]
       │
       ▼
[Confirmation with animation]
  "Workout logged!"
  Streak updated: "13 days in a row"
  [View dashboard]
```

---

## Flow 5: Body Progress

```
[Menu → Progress]
       │
       ▼
[Main View]
  Weight chart (timeline)
  Last entry: 78.5 kg (3 days ago)
  [Log new weight]  [View photos]  [View measurements]
       │
       ├── [Log new weight]
       │        │
       │        ▼
       │   Weight: [78.2] kg
       │   Measurements (optional):
       │     Chest [   ] Waist [   ] Hips [   ]
       │     Left arm [   ] Right arm [   ]
       │   Photos (optional):
       │     [Front] [Back] [Left] [Right]
       │   [Save]
       │
       ├── [View photos]
       │        │
       │        ▼
       │   Side-by-side comparator
       │   Date 1: [Week 1 ▼]  Date 2: [Week 8 ▼]
       │   [Week 1 photo]       [Week 8 photo]
       │
       └── [View measurements]
                │
                ▼
           Per-measurement charts
           Chest: 95cm → 98cm (+3cm)
           Waist: 82cm → 79cm (-3cm)
```

---

## Flow 6: Weekly Review (Diet Adjustment)

```
[Automatic notification after X weeks]
  "Time to review your progress"
       │
       ▼
[Review Screen]
  Period: Weeks 1-4

  Summary:
  - Weight: 82kg → 80.5kg (-1.5kg)
  - Macro adherence: 78%
  - Workouts: 14 of 16 planned days

  Recommendation:
  "Great progress! Reducing 100 kcal to keep moving forward"

  Suggested new macros:
  2,100 kcal | P: 160g | C: 200g | F: 70g

  [Accept new plan]  [Keep current]
       │
       ▼
  [Dashboard with new macros applied]
```

---

## Flow 7: Daily Dashboard

```
[Dashboard - Main View]

┌─────────────────────────────────────┐
│  Hi, Gerson             Day 13     │
│                                      │
│  ┌─ Calories ────────────────────┐  │
│  │ 1,450 / 2,200 kcal           │  │
│  │ [████████░░░░░] 66%           │  │
│  └───────────────────────────────┘  │
│                                      │
│  Protein     85g / 160g  [█████░░]  │
│  Carbs      120g / 220g  [█████░░]  │
│  Fat         45g / 73g   [█████░░]  │
│                                      │
│  ┌─ Today's Meals ──────────────┐  │
│  │ Breakfast       380 kcal      │  │
│  │ Lunch           620 kcal      │  │
│  │ Snack           150 kcal      │  │
│  │ + Log meal                    │  │
│  └───────────────────────────────┘  │
│                                      │
│  ┌─ Workout ────────────────────┐  │
│  │ Chest + Triceps  60 min       │  │
│  │    or                         │  │
│  │ [ Log workout ]               │  │
│  └───────────────────────────────┘  │
│                                      │
│  ┌─ Streaks ────────────────────┐  │
│  │ Workout:     13 days          │  │
│  │ Nutrition:    8 days          │  │
│  │ Combined:     8 days          │  │
│  └───────────────────────────────┘  │
│                                      │
│  [Home] [Meal] [Gym] [Stats] [Me]   │
└─────────────────────────────────────┘
```

---

## Main Navigation (Bottom Tab Bar)

| Icon | Section | Content |
|------|---------|---------|
| Home | Home | Daily dashboard |
| Meal | Meal | Log meal (opens camera directly) |
| Gym | Gym | Workout logging + calendar |
| Stats | Stats | Body progress + charts |
| Me | Profile | Profile, goals, settings, share |
