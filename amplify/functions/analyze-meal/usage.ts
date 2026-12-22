/**
 * Per-user daily cap on AI requests (meal photos, text estimates and labels
 * together). It protects the shared AI quota: on the free tier, one user (or
 * a bot) could otherwise exhaust it for everyone. Pure logic over a small
 * storage interface, so it is unit-tested without AWS.
 */

export const DAILY_AI_LIMIT = 25;

/** Error message the client recognises as "daily limit reached". */
export const DAILY_LIMIT_ERROR = "AI_DAILY_LIMIT";

/** Days roll over at midnight in Colombia/Ecuador/Peru (UTC-5), the main audience. */
const DAY_OFFSET_HOURS = -5;

export function usageDay(now: Date = new Date()): string {
  return new Date(now.getTime() + DAY_OFFSET_HOURS * 3_600_000).toISOString().slice(0, 10);
}

export interface UsageStore {
  /** Requests counted so far for this key, or null when there is no record. */
  get(key: string): Promise<number | null>;
  /** Save the new count (create the record when `isNew`). */
  set(key: string, count: number, isNew: boolean): Promise<void>;
}

const usageKey = (userId: string, day: string) => `${userId}#${day}`;

/**
 * Count one AI request for the user. Returns false (and counts nothing) when
 * today's limit is already reached. Not strictly atomic: two requests at the
 * same instant may both pass, which is fine for a soft cap.
 */
export async function consumeAiQuota(
  store: UsageStore,
  userId: string,
  now: Date = new Date(),
  limit: number = DAILY_AI_LIMIT,
): Promise<boolean> {
  const key = usageKey(userId, usageDay(now));
  const used = await store.get(key);
  if ((used ?? 0) >= limit) return false;
  await store.set(key, (used ?? 0) + 1, used === null);
  return true;
}

/** Give back a request that failed on the provider's side (not the user's fault). */
export async function refundAiQuota(store: UsageStore, userId: string, now: Date = new Date()): Promise<void> {
  const key = usageKey(userId, usageDay(now));
  const used = await store.get(key);
  if (used && used > 0) await store.set(key, used - 1, false);
}
