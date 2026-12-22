import type { DetectedFood, MealType } from "@/lib/types";
import type { PreparedPhoto } from "./image";

/**
 * The meal being logged, handed from the capture screen to the result screen.
 * Kept in memory (a photo is too big for sessionStorage): a full reload of
 * the result screen simply sends the user back to capture.
 */
export interface MealDraft {
  mealType: MealType;
  /** Absent for manual entry. */
  photo?: PreparedPhoto;
  /** Foods to start with: logging a saved meal again ("Registrar de nuevo"). */
  foods?: DetectedFood[];
}

let draft: MealDraft | null = null;

export function setMealDraft(next: MealDraft): void {
  clearMealDraft();
  draft = next;
}

export function getMealDraft(): MealDraft | null {
  return draft;
}

/** Drop the draft and free its preview URL. */
export function clearMealDraft(): void {
  if (draft?.photo) URL.revokeObjectURL(draft.photo.previewUrl);
  draft = null;
}
