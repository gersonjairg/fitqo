# Fitqo — MVP Features

## F1: Onboarding & Profile

### Registration
- Login with email or Google
- Initial data: name, age, sex, weight, height
- Physical activity level (sedentary, light, moderate, active, very active)
- Job type (office, mixed, physical)
- Goal: deficit, maintenance, or surplus

### Automatic Calculation
- TDEE (maintenance calories) using Mifflin-St Jeor formula
- Adjustment based on goal (-300/-500 kcal deficit, +300/+500 surplus)
- Macro distribution in grams (protein, carbs, fat)
- User can manually adjust if desired

---

## F2: Meal Photo → AI Macro Estimation

### Flow
1. User taps "Log meal" button
2. Takes a photo or selects from gallery
3. AI analyzes the image and returns:
   - Detected foods (e.g., "white rice, chicken breast, salad")
   - Estimated portion in grams
   - Calories
   - Protein (g)
   - Carbs (g)
   - Fat (g)
4. User can **correct**:
   - Change portion size (e.g., 150g instead of 100g)
   - Add/remove detected foods
   - Manually edit macros
5. Record is saved

### Daily View
- Daily summary: target vs consumed
- Progress bar per macro (e.g., "85g / 150g protein")
- List of logged meals with photo thumbnail

### Manual Meal Entry
- Option to log a meal manually (search food + portion)
- Basic common food database

---

## F3: Workout Logging

### Flow
1. User taps "Log workout"
2. Selects type: Chest, Back, Legs, Shoulders, Arms, Cardio, Full Body, Other
3. Optionally adds notes (e.g., "bench press 80kg x 8")
4. Sets approximate duration
5. Saved with date and time

### View
- Monthly calendar with marked days (workout / rest)
- Workout history with muscle group filter

---

## F4: Streaks

### Streak Types
- **Workout streak:** consecutive days at the gym
- **Nutrition streak:** consecutive days hitting macros (within a margin, e.g., +-10%)
- **Combined streak:** days completing both workout + nutrition

### Display
- Large counter visible on dashboard: "12 days in a row"
- All-time best streak
- Completed weeks (weekly badge)
- Indicator for today's completion status

### Motivation
- Motivational messages at milestones (7, 14, 30, 60, 90 days)
- Alert when streak is at risk ("Don't lose your 15-day streak!")

---

## F5: Body Tracking

### Weight & Measurements
- Weight (kg)
- Optional measurements: chest, waist, hips, arms, legs
- Suggested frequency: weekly

### Progress Photos
- 4 angles: front, back, left, right
- Stored with date association
- Visual comparator: select 2 dates and view side by side

### Statistics
- Weight over time chart
- Measurements over time chart
- Trend indicator (gaining, losing, stable)

---

## F6: Smart Diet Adjustment

### Logic
- Every X weeks (configurable, default 4), the app analyzes:
  - Recorded weight vs previous weight
  - Macro adherence (% of days on target)
  - Weight trend (weekly average)
- Generates recommendation:
  - If in deficit and weight isn't dropping → reduce calories 100-200 kcal
  - If in surplus and gaining too fast → moderate calories
  - If on track → maintain
- User decides whether to accept the new recommendation or not

### View
- Notification: "It's been 4 weeks. Based on your progress, we recommend adjusting to X calories"
- Adjustment history

---

## F7: Basic Social

### MVP Minimum
- Share streak as an image (for Instagram stories, WhatsApp, etc.)
- Format: card with Fitqo logo + "30 days without missing" + basic stats

### Phase 2 (Future)
- Friend feed
- Streak competitions between friends
- Group challenges

---

## Development Priority

| Priority | Feature | Reason |
|----------|---------|--------|
| 1 | F1: Onboarding + Profile | No app without this |
| 2 | F2: Photo → AI Macros | Main differentiator |
| 3 | F3: Workout logging | Core tracking |
| 4 | F4: Streaks | User retention |
| 5 | F5: Body tracking | Strong added value |
| 6 | F6: Diet adjustment | Smart automation |
| 7 | F7: Social | Nice to have for MVP |
