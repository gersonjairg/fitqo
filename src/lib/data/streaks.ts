import { localDateString } from "@/lib/utils/date";
import { type DayTotals, type Streaks, computeStreaks } from "@/lib/streaks/streaks";
import { type GoalChange, goalForWeek, parseGoals, scheduleGoal } from "@/lib/streaks/goals";
import { getDataClient, getOwnerId, listAll, setCachedProfile, type UserProfile } from "./profile";

/** Calories and protein per day, from every meal (corrected values first). */
async function loadDayTotals(): Promise<Map<string, DayTotals>> {
  const models = getDataClient().models;
  const owner = await getOwnerId();
  // Only the fields the streaks need: the photo/foods JSON stays on the server.
  const meals = await listAll((nextToken) =>
    models.Meal.listMealsByOwnerAndDate(
      { owner },
      { selectionSet: ["date", "totalCalories", "finalCalories", "totalProtein", "finalProtein"], nextToken },
    ),
  );
  const byDate = new Map<string, DayTotals>();
  for (const meal of meals) {
    const day = byDate.get(meal.date) ?? { calories: 0, protein: 0 };
    day.calories += meal.finalCalories ?? meal.totalCalories ?? 0;
    day.protein += meal.finalProtein ?? meal.totalProtein ?? 0;
    byDate.set(meal.date, day);
  }
  return byDate;
}

export async function loadWorkoutDates(): Promise<string[]> {
  const models = getDataClient().models;
  const owner = await getOwnerId();
  const workouts = await listAll((nextToken) =>
    models.Workout.listWorkoutsByOwnerAndDate({ owner }, { selectionSet: ["date"], nextToken }),
  );
  return workouts.map((w) => w.date);
}

export function workoutGoalsOf(profile: UserProfile): GoalChange[] {
  return parseGoals(profile.workoutGoals);
}

/**
 * The user's streaks from their whole history. Nutrition uses the profile's
 * current targets (past targets aren't stored); each workout week uses the
 * goal it had.
 */
export async function loadStreaks(profile: UserProfile): Promise<Streaks> {
  const [totalsByDate, workoutDates] = await Promise.all([loadDayTotals(), loadWorkoutDates()]);
  const goals = workoutGoalsOf(profile);
  return computeStreaks({
    totalsByDate,
    workoutDates,
    targets: { calories: profile.targetCalories ?? 0, protein: profile.targetProtein ?? 0 },
    goalFor: (week) => goalForWeek(goals, week),
    today: localDateString(),
  });
}

/**
 * Change the weekly workout goal from the profile: always from next Monday
 * (without history, this week keeps the default). Only onboarding sets a
 * goal for the current week.
 */
export async function saveWorkoutGoal(profile: UserProfile, goal: number): Promise<UserProfile> {
  const goals = scheduleGoal(workoutGoalsOf(profile), goal, localDateString());
  const { data, errors } = await getDataClient().models.UserProfile.update({
    id: profile.id,
    workoutGoals: JSON.stringify(goals),
  });
  if (errors?.length) throw new Error(errors[0].message);
  if (!data) throw new Error("Profile not updated");
  setCachedProfile(data);
  return data;
}
