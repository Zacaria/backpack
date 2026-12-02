export const PLANS = {
  free: { skills: 25, characters: 150_000 },
  plus: { skills: 100, characters: 1_000_000 },
} as const;
export type Plan = keyof typeof PLANS;
export const SETTINGS_PLAN_URL = "https://bagaj.io/settings#plan";

export async function planFor(db: D1Database, userId: string): Promise<Plan> {
  const row = await db
    .prepare("SELECT status FROM subscriptions WHERE userId=?")
    .bind(userId)
    .first<{ status: string }>();
  return row && ["active", "trialing", "past_due"].includes(row.status) ? "plus" : "free";
}

export async function getUsage(db: D1Database, userId: string) {
  const plan = await planFor(db, userId);
  const usage = await db
    .prepare(
      "SELECT COUNT(*) AS skills, COALESCE(SUM(length(content)), 0) AS characters FROM skills WHERE userId=?",
    )
    .bind(userId)
    .first<{ skills: number; characters: number }>();
  return { plan, skills: usage!.skills, characters: usage!.characters, limits: PLANS[plan] };
}
