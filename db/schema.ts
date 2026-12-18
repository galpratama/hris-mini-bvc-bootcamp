import { blob, index, integer, sqliteTable, text, type AnySQLiteColumn } from "drizzle-orm/sqlite-core";
import type { LeaveStatus, LeaveType } from "../lib/leave";

export type Role = "admin" | "employee";

export const companies = sqliteTable("companies", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  ownerUserId: integer("owner_user_id"),
  createdAt: text("created_at").notNull(),
});

export const users = sqliteTable(
  "users",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    companyId: integer("company_id")
      .notNull()
      .references(() => companies.id),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    passwordHash: text("password_hash").notNull(),
    role: text("role").$type<Role>().notNull().default("employee"),
    active: integer("active", { mode: "boolean" }).notNull().default(true),
    jobTitle: text("job_title").notNull(),
    department: text("department").notNull(),
    managerId: integer("manager_id").references((): AnySQLiteColumn => users.id),
  },
  (t) => [index("users_company_idx").on(t.companyId)],
);

export const sessions = sqliteTable("sessions", {
  id: text("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: integer("expires_at").notNull(),
});

export const leaveRequests = sqliteTable("leave_requests", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  type: text("type").$type<LeaveType>().notNull(),
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  days: integer("days").notNull(),
  reason: text("reason").notNull(),
  attachmentPath: text("attachment_path"),
  status: text("status").$type<LeaveStatus>().notNull().default("pending"),
  reviewerId: integer("reviewer_id").references(() => users.id),
  reviewNote: text("review_note"),
  createdAt: text("created_at").notNull(),
  reviewedAt: text("reviewed_at"),
});

export const attachments = sqliteTable("attachments", {
  name: text("name").primaryKey(),
  data: blob("data", { mode: "buffer" }).notNull(),
});

export const loginFailures = sqliteTable("login_failures", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  key: text("key").notNull(),
  at: integer("at").notNull(),
});

export type User = typeof users.$inferSelect;
export type Company = typeof companies.$inferSelect;
export type LeaveRequest = typeof leaveRequests.$inferSelect;
