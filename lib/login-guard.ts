import { and, eq, gt, lt, sql } from "drizzle-orm";
import { db } from "@/db";
import { loginFailures } from "@/db/schema";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_PER_EMAIL_AND_IP = 5;
const MAX_PER_EMAIL = 30;

const keys = (email: string, ip: string) => ({ user: `u:${email}`, userIp: `ui:${email}|${ip}` });

async function countRecent(key: string) {
  const [row] = await db
    .select({ n: sql<number>`count(*)` })
    .from(loginFailures)
    .where(and(eq(loginFailures.key, key), gt(loginFailures.at, Date.now() - WINDOW_MS)));
  return row.n;
}

export async function isLocked(email: string, ip: string) {
  const k = keys(email, ip);
  const [userIp, user] = await Promise.all([countRecent(k.userIp), countRecent(k.user)]);
  return userIp >= MAX_PER_EMAIL_AND_IP || user >= MAX_PER_EMAIL;
}

export async function recordFailure(email: string, ip: string) {
  const k = keys(email, ip);
  const at = Date.now();
  await db.delete(loginFailures).where(lt(loginFailures.at, at - WINDOW_MS));
  await db.insert(loginFailures).values([{ key: k.userIp, at }, { key: k.user, at }]);
}

export async function clearFailures(email: string, ip: string) {
  await db.delete(loginFailures).where(eq(loginFailures.key, keys(email, ip).userIp));
}
