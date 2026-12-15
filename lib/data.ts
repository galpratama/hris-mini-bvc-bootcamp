import { and, desc, eq, gte, inArray, like, lte, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";
import { db } from "@/db";
import { leaveRequests, users } from "@/db/schema";
import { ANNUAL_QUOTA } from "@/lib/leave";

export async function getAnnualUsage(userId: number, year: number) {
  const rows = await db
    .select({ status: leaveRequests.status, days: sql<number>`sum(${leaveRequests.days})` })
    .from(leaveRequests)
    .where(
      and(
        eq(leaveRequests.userId, userId),
        eq(leaveRequests.type, "annual"),
        inArray(leaveRequests.status, ["approved", "pending"]),
        like(leaveRequests.startDate, `${year}-%`),
      ),
    )
    .groupBy(leaveRequests.status);
  const used = rows.find((r) => r.status === "approved")?.days ?? 0;
  const pending = rows.find((r) => r.status === "pending")?.days ?? 0;
  return { used, pending, remaining: ANNUAL_QUOTA - used, available: ANNUAL_QUOTA - used - pending };
}

export async function hasOverlap(userId: number, start: string, end: string) {
  const [row] = await db
    .select({ id: leaveRequests.id })
    .from(leaveRequests)
    .where(
      and(
        eq(leaveRequests.userId, userId),
        inArray(leaveRequests.status, ["approved", "pending"]),
        lte(leaveRequests.startDate, end),
        gte(leaveRequests.endDate, start),
      ),
    )
    .limit(1);
  return Boolean(row);
}

export async function countSubordinates(managerId: number) {
  const [row] = await db
    .select({ n: sql<number>`count(*)` })
    .from(users)
    .where(eq(users.managerId, managerId));
  return row.n;
}

export async function countPendingForManager(managerId: number) {
  const [row] = await db
    .select({ n: sql<number>`count(*)` })
    .from(leaveRequests)
    .innerJoin(users, eq(leaveRequests.userId, users.id))
    .where(and(eq(users.managerId, managerId), eq(leaveRequests.status, "pending")));
  return row.n;
}

export function getMyRequests(userId: number, limit?: number) {
  const query = db
    .select()
    .from(leaveRequests)
    .where(eq(leaveRequests.userId, userId))
    .orderBy(desc(leaveRequests.startDate), desc(leaveRequests.id));
  return limit ? query.limit(limit) : query;
}

const employee = alias(users, "employee");

export function getTeamRequests(managerId: number) {
  return db
    .select({ request: leaveRequests, employee })
    .from(leaveRequests)
    .innerJoin(employee, eq(leaveRequests.userId, employee.id))
    .where(eq(employee.managerId, managerId))
    .orderBy(desc(leaveRequests.createdAt), desc(leaveRequests.id));
}

export function getLeavesInRange(start: string, end: string) {
  return db
    .select({ request: leaveRequests, employee })
    .from(leaveRequests)
    .innerJoin(employee, eq(leaveRequests.userId, employee.id))
    .where(
      and(eq(leaveRequests.status, "approved"), lte(leaveRequests.startDate, end), gte(leaveRequests.endDate, start)),
    )
    .orderBy(leaveRequests.startDate);
}

export function getDepartments() {
  return db
    .select({ name: users.department, members: sql<number>`count(*)` })
    .from(users)
    .groupBy(users.department)
    .orderBy(users.department);
}
