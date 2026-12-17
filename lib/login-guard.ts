import { and, eq, gt, lt, sql } from "drizzle-orm";
import { db } from "@/db";
import { loginFailures } from "@/db/schema";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_PER_USERNAME_AND_IP = 5;
const MAX_PER_USERNAME = 30;

const keys = (username: string, ip: string) => ({ user: `u:${username}`, userIp: `ui:${username}|${ip}` });

async function countRecent(key: string) {
  const [row] = await db
    .select({ n: sql<number>`count(*)` })
    .from(loginFailures)
    .where(and(eq(loginFailures.key, key), gt(loginFailures.at, Date.now() - WINDOW_MS)));
  return row.n;
}

export async function isLocked(username: string, ip: string) {
  const k = keys(username, ip);
  const [userIp, user] = await Promise.all([countRecent(k.userIp), countRecent(k.user)]);
  return userIp >= MAX_PER_USERNAME_AND_IP || user >= MAX_PER_USERNAME;
}

export async function recordFailure(username: string, ip: string) {
  const k = keys(username, ip);
  const at = Date.now();
  await db.delete(loginFailures).where(lt(loginFailures.at, at - WINDOW_MS));
  await db.insert(loginFailures).values([{ key: k.userIp, at }, { key: k.user, at }]);
}

export async function clearFailures(username: string, ip: string) {
  await db.delete(loginFailures).where(eq(loginFailures.key, keys(username, ip).userIp));
}
