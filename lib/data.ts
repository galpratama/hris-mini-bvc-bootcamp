import { and, desc, eq, gte, inArray, like, lte, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";
import { db } from "@/db";
import { companies, leaveRequests, users } from "@/db/schema";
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
    .where(and(eq(users.managerId, managerId), eq(users.active, true)));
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

export function getLeavesInRange(companyId: number, start: string, end: string) {
  return db
    .select({ request: leaveRequests, employee })
    .from(leaveRequests)
    .innerJoin(employee, eq(leaveRequests.userId, employee.id))
    .where(
      and(
        eq(employee.companyId, companyId),
        eq(employee.active, true),
        eq(leaveRequests.status, "approved"),
        lte(leaveRequests.startDate, end),
        gte(leaveRequests.endDate, start),
      ),
    )
    .orderBy(leaveRequests.startDate);
}

export function getDepartments(companyId: number) {
  return db
    .select({ name: users.department, members: sql<number>`count(*)` })
    .from(users)
    .where(and(eq(users.companyId, companyId), eq(users.active, true)))
    .groupBy(users.department)
    .orderBy(users.department);
}

const manager = alias(users, "manager");

export function listEmployees(companyId: number, includeInactive: boolean) {
  return db
    .select({ user: users, managerName: manager.name })
    .from(users)
    .leftJoin(manager, eq(users.managerId, manager.id))
    .where(and(eq(users.companyId, companyId), includeInactive ? undefined : eq(users.active, true)))
    .orderBy(desc(users.active), users.name);
}

export async function getEmployee(companyId: number, id: number) {
  const [row] = await db
    .select()
    .from(users)
    .where(and(eq(users.companyId, companyId), eq(users.id, id)));
  return row ?? null;
}

export function listManagerOptions(companyId: number) {
  return db
    .select({ id: users.id, name: users.name, jobTitle: users.jobTitle })
    .from(users)
    .where(and(eq(users.companyId, companyId), eq(users.active, true)))
    .orderBy(users.name);
}

export async function countActiveAdmins(companyId: number) {
  const [row] = await db
    .select({ n: sql<number>`count(*)` })
    .from(users)
    .where(and(eq(users.companyId, companyId), eq(users.active, true), eq(users.role, "admin")));
  return row.n;
}

export const LAST_ADMIN_MESSAGE = "Perusahaan harus punya minimal satu admin aktif.";

type Executor = Pick<typeof db, "select">;

export async function ensureAdminLeft(executor: Executor, companyId: number) {
  const [row] = await executor
    .select({ n: sql<number>`count(*)` })
    .from(users)
    .where(and(eq(users.companyId, companyId), eq(users.active, true), eq(users.role, "admin")));
  if (row.n < 1) throw new Error(LAST_ADMIN_MESSAGE);
}

export async function countActiveEmployees(companyId: number) {
  const [row] = await db
    .select({ n: sql<number>`count(*)` })
    .from(users)
    .where(and(eq(users.companyId, companyId), eq(users.active, true)));
  return row.n;
}

export async function getCompanyBilling(companyId: number) {
  const [row] = await db
    .select({ createdAt: companies.createdAt, trialEndsAt: companies.trialEndsAt, paidUntil: companies.paidUntil })
    .from(companies)
    .where(eq(companies.id, companyId));
  return row;
}
