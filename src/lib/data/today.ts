import { getDataClient, listAll } from "./profile";
import type { Schema } from "../../../amplify/data/resource";

export type Meal = Schema["Meal"]["type"];
export type Workout = Schema["Workout"]["type"];

/** Meals logged on the given local date (YYYY-MM-DD). */
export async function listMealsForDate(date: string): Promise<Meal[]> {
  const models = getDataClient().models;
  return listAll((nextToken) =>
    models.Meal.list({ filter: { date: { eq: date } }, nextToken }),
  );
}

/** Workouts logged on the given local date (YYYY-MM-DD). */
export async function listWorkoutsForDate(date: string): Promise<Workout[]> {
  const models = getDataClient().models;
  return listAll((nextToken) =>
    models.Workout.list({ filter: { date: { eq: date } }, nextToken }),
  );
}
