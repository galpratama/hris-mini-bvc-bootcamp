import { and, eq, gt, lt, sql } from "drizzle-orm";
import { db } from "@/db";
import { loginFailures } from "@/db/schema";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 5;

export async function isLocked(key: string) {
  const [row] = await db
    .select({ n: sql<number>`count(*)` })
    .from(loginFailures)
    .where(and(eq(loginFailures.key, key), gt(loginFailures.at, Date.now() - WINDOW_MS)));
  return row.n >= MAX_FAILURES;
}

export async function recordFailure(key: string) {
  await db.delete(loginFailures).where(lt(loginFailures.at, Date.now() - WINDOW_MS));
  await db.insert(loginFailures).values({ key, at: Date.now() });
}

export async function clearFailures(key: string) {
  await db.delete(loginFailures).where(eq(loginFailures.key, key));
}
