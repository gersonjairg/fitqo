import type { TDEEInput, TDEEResult } from '@/lib/types';

const ACTIVITY_MULTIPLIERS: Record<TDEEInput['activityLevel'], number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

const JOB_TYPE_ADJUSTMENTS: Record<TDEEInput['jobType'], number> = {
  office: 0,
  mixed: 100,
  physical: 200,
};

function getGoalAdjustment(input: TDEEInput): number {
  if (input.goal === 'deficit') {
    if (input.deficitLevel === 'moderate') return -500;
    return -300; // light (default)
  }
  if (input.goal === 'surplus') {
    if (input.surplusLevel === 'moderate') return +500;
    return +300; // light (default)
  }
  return 0; // maintenance
}

/**
 * Mifflin-St Jeor's sex constant. There is no validated constant beyond male
 * and female, so "prefer not to say" uses their midpoint; the weekly adaptive
 * adjustment corrects any remaining error from real data.
 */
const SEX_CONSTANT: Record<TDEEInput["sex"], number> = {
  male: 5,
  female: -161,
  unspecified: -78,
};

export function calculateTDEE(input: TDEEInput): TDEEResult {
  const { weight, height, age, sex, activityLevel, jobType } = input;

  // 1. BMR — Mifflin-St Jeor
  const bmr = 10 * weight + 6.25 * height - 5 * age + SEX_CONSTANT[sex];

  // 2. TDEE = BMR × activity multiplier
  const tdee = bmr * ACTIVITY_MULTIPLIERS[activityLevel];

  // 3. Job type adjustment
  const tdeeAdjusted = tdee + JOB_TYPE_ADJUSTMENTS[jobType];

  // 4. Goal adjustment → target calories
  const targetCalories = tdeeAdjusted + getGoalAdjustment(input);

  // 5. Macro distribution
  const targetProtein = weight * 2; // 2 g per kg
  const proteinCalories = targetProtein * 4;

  const targetFat = (targetCalories * 0.25) / 9;
  const fatCalories = targetFat * 9;

  const remainingCalories = targetCalories - proteinCalories - fatCalories;
  const targetCarbs = remainingCalories / 4;

  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    maintenanceCalories: Math.round(tdeeAdjusted),
    targetCalories: Math.round(targetCalories),
    targetProtein: Math.round(targetProtein),
    targetCarbs: Math.round(targetCarbs),
    targetFat: Math.round(targetFat),
  };
}
