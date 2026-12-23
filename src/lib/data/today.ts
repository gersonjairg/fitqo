import { getDataClient, getOwnerId, listAll } from "./profile";
import type { Schema } from "../../../amplify/data/resource";

export type Meal = Schema["Meal"]["type"];
export type Workout = Schema["Workout"]["type"];

/** Meals logged on the given local date (YYYY-MM-DD). */
export async function listMealsForDate(date: string): Promise<Meal[]> {
  const models = getDataClient().models;
  const owner = await getOwnerId();
  return listAll((nextToken) =>
    models.Meal.listMealsByOwnerAndDate({ owner, date: { eq: date } }, { nextToken }),
  );
}

/** Workouts logged on the given local date (YYYY-MM-DD). */
export async function listWorkoutsForDate(date: string): Promise<Workout[]> {
  const models = getDataClient().models;
  const owner = await getOwnerId();
  return listAll((nextToken) =>
    models.Workout.listWorkoutsByOwnerAndDate({ owner, date: { eq: date } }, { nextToken }),
  );
}
