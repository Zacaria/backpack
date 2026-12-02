export const PLANS = {
  free: { skills: 25, characters: 150_000 },
  plus: { skills: 100, characters: 1_000_000 },
} as const;
export type Plan = keyof typeof PLANS;
export const PRICING_URL = "https://bagaj.io/#pricing";

export async function planFor(_db: D1Database, _userId: string): Promise<Plan> {
  // The payment card stores the account plan and changes only this function.
  return "free";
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
