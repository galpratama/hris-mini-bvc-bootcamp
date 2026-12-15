"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { leaveRequests, users } from "@/db/schema";
import { createSession, deleteSession, requireUser } from "@/lib/auth";
import { getAnnualUsage, hasOverlap } from "@/lib/data";
import {
  ANNUAL_QUOTA,
  ATTACHMENT_TYPES,
  LEAVE_TYPES,
  MAX_ATTACHMENT_BYTES,
  countDays,
  isLeaveType,
  maternityEnd,
  validateLeave,
} from "@/lib/leave";
import { hashPassword, verifyPassword } from "@/lib/password";
import { saveUpload } from "@/lib/uploads";

export type FormState = { error?: string; username?: string } | undefined;

const DUMMY_HASH = hashPassword("timing-equalizer");

const text = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();

export async function login(_: FormState, formData: FormData): Promise<FormState> {
  const username = text(formData, "username").toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!username || !password) return { error: "Username dan password wajib diisi." };

  const [user] = await db.select().from(users).where(eq(users.username, username));
  const valid = verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !valid) return { error: "Username atau password salah.", username };

  await createSession(user.id);
  redirect("/");
}

export async function logout() {
  await deleteSession();
  redirect("/login");
}

async function saveAttachment(file: File) {
  const ext = ATTACHMENT_TYPES[file.type];
  const name = `${randomUUID()}.${ext}`;
  await saveUpload(name, Buffer.from(await file.arrayBuffer()));
  return name;
}

export async function submitLeave(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const type = formData.get("type");
  if (!isLeaveType(type)) return { error: "Jenis cuti tidak dikenal." };

  const start = text(formData, "start");
  const end = type === "maternity" ? (maternityEnd(start) ?? "") : text(formData, "end");
  const reason = text(formData, "reason");
  if (!reason) return { error: "Alasan wajib diisi." };
  if (reason.length > 500) return { error: "Alasan maksimal 500 karakter." };

  const upload = formData.get("attachment");
  const file = upload instanceof File && upload.size > 0 ? upload : null;
  if (file && LEAVE_TYPES[type].needsAttachment) {
    if (!ATTACHMENT_TYPES[file.type]) return { error: "Lampiran harus JPG, PNG atau PDF." };
    if (file.size > MAX_ATTACHMENT_BYTES) return { error: "Lampiran maksimal 2 MB." };
  }

  const usage = await getAnnualUsage(user.id, Number(start.slice(0, 4)) || new Date().getFullYear());
  const error = validateLeave({ type, start, end, hasAttachment: Boolean(file), annualAvailable: usage.available });
  if (error) return { error };
  if (await hasOverlap(user.id, start, end)) {
    return { error: "Tanggal ini bentrok dengan pengajuan lain yang masih menunggu atau sudah disetujui." };
  }

  const autoApprove = user.managerId === null;
  const now = new Date().toISOString();
  await db.insert(leaveRequests).values({
    userId: user.id,
    type,
    startDate: start,
    endDate: end,
    days: countDays(type, start, end),
    reason,
    attachmentPath: file && LEAVE_TYPES[type].needsAttachment ? await saveAttachment(file) : null,
    status: autoApprove ? "approved" : "pending",
    createdAt: now,
    reviewedAt: autoApprove ? now : null,
  });

  revalidatePath("/", "layout");
  redirect("/cuti");
}

export async function cancelLeave(id: number) {
  const user = await requireUser();
  await db
    .update(leaveRequests)
    .set({ status: "cancelled" })
    .where(and(eq(leaveRequests.id, id), eq(leaveRequests.userId, user.id), eq(leaveRequests.status, "pending")));
  revalidatePath("/", "layout");
}

export async function reviewLeave(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const id = Number(formData.get("id"));
  const decision = formData.get("decision");
  const note = text(formData, "note");
  if (decision !== "approve" && decision !== "reject") return { error: "Keputusan tidak dikenal." };

  const [row] = await db
    .select({ request: leaveRequests, managerId: users.managerId })
    .from(leaveRequests)
    .innerJoin(users, eq(leaveRequests.userId, users.id))
    .where(eq(leaveRequests.id, id));
  if (!row || row.managerId !== user.id) return { error: "Kamu bukan atasan langsung karyawan ini." };
  if (row.request.status !== "pending") return { error: "Pengajuan ini sudah diproses." };

  if (decision === "reject" && !note) return { error: "Alasan penolakan wajib diisi." };

  if (decision === "approve" && LEAVE_TYPES[row.request.type].deductsBalance) {
    const usage = await getAnnualUsage(row.request.userId, Number(row.request.startDate.slice(0, 4)));
    if (usage.used + row.request.days > ANNUAL_QUOTA) {
      return { error: `Saldo karyawan tinggal ${usage.remaining} hari, tidak cukup untuk ${row.request.days} hari.` };
    }
  }

  await db
    .update(leaveRequests)
    .set({
      status: decision === "approve" ? "approved" : "rejected",
      reviewerId: user.id,
      reviewNote: note || null,
      reviewedAt: new Date().toISOString(),
    })
    .where(and(eq(leaveRequests.id, id), eq(leaveRequests.status, "pending")));

  revalidatePath("/", "layout");
  return undefined;
}
