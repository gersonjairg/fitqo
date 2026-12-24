/**
 * Sex for the metabolism formula only (not gender identity). "unspecified":
 * the user preferred not to say; the formula uses the midpoint.
 */
export type Sex = 'male' | 'female' | 'unspecified';

// User Profile
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  age: number;
  sex: Sex;
  weight: number; // kg
  height: number; // cm
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  jobType: 'office' | 'mixed' | 'physical';
  goal: 'deficit' | 'maintenance' | 'surplus';
  deficitLevel?: 'light' | 'moderate';
  surplusLevel?: 'light' | 'moderate';
  targetCalories: number;
  targetProtein: number;
  targetCarbs: number;
  targetFat: number;
  weeklyReviewInterval: number;
  streakReminderEnabled: boolean;
  createdAt?: string;
  updatedAt?: string;
}

// Detected food item from AI
export interface DetectedFood {
  name: string;
  grams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

// Meal
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface Meal {
  id: string;
  userId: string;
  photoKey?: string;
  photoUrl?: string;
  mealType: MealType;
  date: string;
  time?: string;
  detectedFoods: DetectedFood[];
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  wasCorrected: boolean;
  correctedFoods?: DetectedFood[];
  finalCalories: number;
  finalProtein: number;
  finalCarbs: number;
  finalFat: number;
  createdAt?: string;
  updatedAt?: string;
}

// Workout
export type WorkoutType = 'chest' | 'back' | 'legs' | 'shoulders' | 'arms' | 'cardio' | 'full_body' | 'other';
export type Intensity = 'light' | 'moderate' | 'hard' | 'extreme';

export interface Workout {
  id: string;
  userId: string;
  date: string;
  time?: string;
  type: WorkoutType;
  muscleGroups: string[];
  duration: number; // minutes
  notes?: string;
  intensity: Intensity;
  createdAt?: string;
  updatedAt?: string;
}

// Body Record
export interface BodyRecord {
  id: string;
  userId: string;
  date: string;
  weight: number;
  chest?: number;
  waist?: number;
  hips?: number;
  armLeft?: number;
  armRight?: number;
  legLeft?: number;
  legRight?: number;
  photoFront?: string;
  photoBack?: string;
  photoLeft?: string;
  photoRight?: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

// Weekly Review
export type RecommendationType = 'maintain' | 'reduce' | 'increase';

export interface WeeklyReview {
  id: string;
  userId: string;
  weekNumber: number;
  startDate: string;
  endDate: string;
  avgCalories: number;
  avgProtein: number;
  avgCarbs: number;
  avgFat: number;
  adherencePercent: number;
  workoutCount: number;
  weightStart: number;
  weightEnd: number;
  weightChange: number;
  recommendation: RecommendationType;
  newTargetCalories: number;
  newTargetProtein: number;
  newTargetCarbs: number;
  newTargetFat: number;
  recommendationReason: string;
  accepted?: boolean;
  acceptedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

// Daily Log
export interface DailyLog {
  id: string;
  userId: string;
  date: string;
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  targetCalories: number;
  targetProtein: number;
  targetCarbs: number;
  targetFat: number;
  mealsCount: number;
  didWorkout: boolean;
  macrosOnTarget: boolean;
  currentWorkoutStreak: number;
  currentNutritionStreak: number;
  currentCombinedStreak: number;
}

// Streak
export type StreakType = 'workout' | 'nutrition' | 'combined';

export interface Streak {
  id: string;
  userId: string;
  type: StreakType;
  currentCount: number;
  currentStartDate?: string;
  bestCount: number;
  bestStartDate?: string;
  bestEndDate?: string;
  milestones: number[];
}

// Macros summary (used in dashboard)
export interface MacrosSummary {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

// TDEE calculation input
export interface TDEEInput {
  weight: number;
  height: number;
  age: number;
  sex: Sex;
  activityLevel: UserProfile['activityLevel'];
  jobType: UserProfile['jobType'];
  goal: UserProfile['goal'];
  deficitLevel?: 'light' | 'moderate';
  surplusLevel?: 'light' | 'moderate';
}

// TDEE calculation result
export interface TDEEResult {
  bmr: number;
  tdee: number;
  /** TDEE + job adjustment, before the goal adjustment */
  maintenanceCalories: number;
  targetCalories: number;
  targetProtein: number;
  targetCarbs: number;
  targetFat: number;
}
