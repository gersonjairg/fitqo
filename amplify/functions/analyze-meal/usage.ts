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
  /**
   * Atomically add 1 to the key's count unless it already reached `limit`
   * (a missing record counts as 0). Returns false, changing nothing, when the
   * limit is reached. Must be a single conditional write: a read-then-write
   * lets parallel requests all pass.
   */
  incrementBelow(key: string, limit: number): Promise<boolean>;
  /** Atomically subtract 1 when the count is above 0. */
  decrement(key: string): Promise<void>;
}

const usageKey = (userId: string, day: string) => `${userId}#${day}`;

/**
 * Count one AI request for the user. Returns false (and counts nothing) when
 * today's limit is already reached.
 */
export function consumeAiQuota(
  store: UsageStore,
  userId: string,
  now: Date = new Date(),
  limit: number = DAILY_AI_LIMIT,
): Promise<boolean> {
  return store.incrementBelow(usageKey(userId, usageDay(now)), limit);
}

/** Give back a request that failed on the provider's side (not the user's fault). */
export function refundAiQuota(store: UsageStore, userId: string, now: Date = new Date()): Promise<void> {
  return store.decrement(usageKey(userId, usageDay(now)));
}
