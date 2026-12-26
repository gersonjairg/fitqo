import { type ClientSchema, a, defineData } from "@aws-amplify/backend";
import { analyzeMeal } from "../functions/analyze-meal/resource.js";

/**
 * Explicit owner field on every owner-scoped model: by default an owner could
 * update `owner` and hand records to another user (e.g. fake meals in someone
 * else's history). Owners may only read it; delete keeps record deletion working.
 */
const ownerField = {
  owner: a.string().authorization((allow) => [allow.owner().to(["read", "delete"])]),
};

const schema = a.schema({
  UserProfile: a
    .model({
      name: a.string().required(),
      email: a.string().required(),
      age: a.integer().required(),
      // Metabolic profile for the calorie formula, not gender identity.
      sex: a.enum(["male", "female"]),
      weight: a.float().required(),
      height: a.float().required(),
      activityLevel: a.enum([
        "sedentary",
        "light",
        "moderate",
        "active",
        "very_active",
      ]),
      jobType: a.enum(["office", "mixed", "physical"]),
      goal: a.enum(["deficit", "maintenance", "surplus"]),
      deficitLevel: a.enum(["light", "moderate"]),
      surplusLevel: a.enum(["light", "moderate"]),
      targetCalories: a.integer(),
      targetProtein: a.float(),
      targetCarbs: a.float(),
      targetFat: a.float(),
      weeklyReviewInterval: a.integer().default(4),
      streakReminderEnabled: a.boolean().default(true),
      /** Workouts per week that keep the workout streak (1–7). */
      // Weekly workout goal history, JSON [{ from: Monday, goal }] (see
      // src/lib/streaks/goals.ts): changes apply from the next week.
      workoutGoals: a.json(),
      // Profile photo in storage (profile-photos/<identityId>/…), 256 px JPEG.
      photoKey: a.string(),
      // The Google/Facebook photo was already imported once: never re-import
      // it after the user removes or replaces it.
      photoImported: a.boolean(),
      ...ownerField,
    })
    // Query the user's own rows by owner (and date) instead of scanning the table.
    .secondaryIndexes((index) => [index("owner").queryField("listProfilesByOwner")])
    .authorization((allow) => [allow.owner()]),

  Meal: a
    .model({
      photoKey: a.string(),
      photoUrl: a.string(),
      mealType: a.enum(["breakfast", "lunch", "dinner", "snack"]),
      date: a.date().required(),
      time: a.time(),
      detectedFoods: a.json(),
      totalCalories: a.integer(),
      totalProtein: a.float(),
      totalCarbs: a.float(),
      totalFat: a.float(),
      wasCorrected: a.boolean().default(false),
      correctedFoods: a.json(),
      finalCalories: a.integer(),
      finalProtein: a.float(),
      finalCarbs: a.float(),
      finalFat: a.float(),
      ...ownerField,
    })
    // Query the user's own rows by owner (and date) instead of scanning the table.
    .secondaryIndexes((index) => [index("owner").sortKeys(["date"]).queryField("listMealsByOwnerAndDate")])
    .authorization((allow) => [allow.owner()]),

  /**
   * AI requests per user and day ("<sub>#YYYY-MM-DD"), for the daily cap in the
   * analyze-meal Lambda, which updates its DynamoDB table directly (atomic
   * conditional increments, see backend.ts). Users have no access through the
   * API, so they cannot reset their count.
   */
  AiUsage: a
    .model({
      count: a.integer().required(),
    })
    // Amplify needs a model-level rule; no user belongs to "admins" (only
    // usable by a future admin tool), so users still cannot touch it.
    .authorization((allow) => [allow.groups(["admins"])]),

  /**
   * A packaged product the user logged from its nutrition label (or typed in),
   * remembered so the next time is one tap with exact values. Values are for
   * ONE serving as printed on the label.
   */
  Product: a
    .model({
      name: a.string().required(),
      servingGrams: a.float().required(),
      /** Countable unit of a serving ("galleta") and how many per serving (6). */
      unitName: a.string(),
      unitsPerServing: a.float(),
      calories: a.float().required(),
      protein: a.float().required(),
      carbs: a.float().required(),
      fat: a.float().required(),
      lastUsedAt: a.datetime(),
      ...ownerField,
    })
    // Query the user's own rows by owner (and date) instead of scanning the table.
    .secondaryIndexes((index) => [index("owner").queryField("listProductsByOwner")])
    .authorization((allow) => [allow.owner()]),

  Workout: a
    .model({
      date: a.date().required(),
      time: a.time(),
      type: a.enum([
        "chest",
        "back",
        "legs",
        "shoulders",
        "arms",
        "cardio",
        "full_body",
        "other",
      ]),
      muscleGroups: a.string().array(),
      duration: a.integer(),
      notes: a.string(),
      intensity: a.enum(["light", "moderate", "hard", "extreme"]),
      ...ownerField,
    })
    // Query the user's own rows by owner (and date) instead of scanning the table.
    .secondaryIndexes((index) => [index("owner").sortKeys(["date"]).queryField("listWorkoutsByOwnerAndDate")])
    .authorization((allow) => [allow.owner()]),

  BodyRecord: a
    .model({
      date: a.date().required(),
      weight: a.float().required(),
      // Tape measurements (cm). The app asks for waist, neck and hips (the
      // widest part of the glutes): the inputs of the US Navy body-fat
      // estimate. chest/arm/leg are unused (kept so old rows stay valid).
      chest: a.float(),
      waist: a.float(),
      neck: a.float(),
      hips: a.float(),
      armLeft: a.float(),
      armRight: a.float(),
      legLeft: a.float(),
      legRight: a.float(),
      photoFront: a.string(),
      photoBack: a.string(),
      photoLeft: a.string(),
      photoRight: a.string(),
      notes: a.string(),
      ...ownerField,
    })
    // One record per day (saving the same date again updates it).
    .secondaryIndexes((index) => [index("owner").sortKeys(["date"]).queryField("listBodyRecordsByOwnerAndDate")])
    .authorization((allow) => [allow.owner()]),

  WeeklyReview: a
    .model({
      weekNumber: a.integer(),
      startDate: a.date().required(),
      endDate: a.date().required(),
      avgCalories: a.integer(),
      avgProtein: a.float(),
      avgCarbs: a.float(),
      avgFat: a.float(),
      adherencePercent: a.float(),
      workoutCount: a.integer(),
      weightStart: a.float(),
      weightEnd: a.float(),
      weightChange: a.float(),
      recommendation: a.enum(["maintain", "reduce", "increase"]),
      newTargetCalories: a.integer(),
      newTargetProtein: a.float(),
      newTargetCarbs: a.float(),
      newTargetFat: a.float(),
      recommendationReason: a.string(),
      accepted: a.boolean(),
      acceptedAt: a.datetime(),
      ...ownerField,
    })
    .authorization((allow) => [allow.owner()]),

  DailyLog: a
    .model({
      date: a.date().required(),
      totalCalories: a.integer(),
      totalProtein: a.float(),
      totalCarbs: a.float(),
      totalFat: a.float(),
      targetCalories: a.integer(),
      targetProtein: a.float(),
      targetCarbs: a.float(),
      targetFat: a.float(),
      mealsCount: a.integer(),
      didWorkout: a.boolean().default(false),
      macrosOnTarget: a.boolean().default(false),
      currentWorkoutStreak: a.integer().default(0),
      currentNutritionStreak: a.integer().default(0),
      currentCombinedStreak: a.integer().default(0),
      ...ownerField,
    })
    .authorization((allow) => [allow.owner()]),

  Streak: a
    .model({
      type: a.enum(["workout", "nutrition", "combined"]),
      currentCount: a.integer().default(0),
      currentStartDate: a.date(),
      bestCount: a.integer().default(0),
      bestStartDate: a.date(),
      bestEndDate: a.date(),
      milestones: a.json(),
      ...ownerField,
    })
    .authorization((allow) => [allow.owner()]),

  // --- AI meal analysis (Lambda + Gemini) ---
  FoodEstimate: a.customType({
    name: a.string().required(),
    grams: a.float().required(),
    calories: a.float().required(),
    protein: a.float().required(),
    carbs: a.float().required(),
    fat: a.float().required(),
  }),

  MealAnalysis: a.customType({
    isFood: a.boolean().required(),
    foods: a.ref("FoodEstimate").required().array().required(),
  }),

  /** One serving as printed on a packaged product's label. */
  NutritionLabel: a.customType({
    isLabel: a.boolean().required(),
    name: a.string().required(),
    servingGrams: a.float().required(),
    unitName: a.string(),
    unitsPerServing: a.float(),
    calories: a.float().required(),
    protein: a.float().required(),
    carbs: a.float().required(),
    fat: a.float().required(),
  }),

  /** Meal photo (base64, resized by the client) → detected foods + macros. */
  analyzeMeal: a
    .query()
    .arguments({
      imageBase64: a.string().required(),
      mimeType: a.string().required(),
    })
    .returns(a.ref("MealAnalysis"))
    .authorization((allow) => [allow.authenticated()])
    .handler(a.handler.function(analyzeMeal)),

  // Same Lambda: read a packaged product's nutrition label from a photo.
  readNutritionLabel: a
    .query()
    .arguments({
      imageBase64: a.string().required(),
      mimeType: a.string().required(),
    })
    .returns(a.ref("NutritionLabel"))
    .authorization((allow) => [allow.authenticated()])
    .handler(a.handler.function(analyzeMeal)),

  // Same Lambda: estimate foods from a text description ("2 tazas de arroz").
  estimateFoods: a
    .query()
    .arguments({ description: a.string().required() })
    .returns(a.ref("MealAnalysis"))
    .authorization((allow) => [allow.authenticated()])
    .handler(a.handler.function(analyzeMeal)),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: "userPool",
  },
});
