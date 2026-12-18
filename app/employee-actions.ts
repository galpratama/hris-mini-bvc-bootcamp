"use server";

import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { leaveRequests, sessions, users, type Role } from "@/db/schema";
import { deleteUserSessions, requireAdmin } from "@/lib/auth";
import { LAST_ADMIN_MESSAGE, countActiveAdmins, countSubordinates, ensureAdminLeft, getEmployee } from "@/lib/data";
import { isEmail, isUniqueEmailError, normalizeEmail } from "@/lib/email";
import { MIN_PASSWORD_LENGTH, hashPassword } from "@/lib/password";
import type { FormState } from "@/app/actions";
import { LOCKED_MESSAGE, isBillingLocked } from "@/lib/billing";

const text = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();

const isLastAdminError = (error: unknown) => error instanceof Error && error.message === LAST_ADMIN_MESSAGE;

async function targetOf(companyId: number, formData: FormData) {
  const id = Number(formData.get("id"));
  const target = Number.isInteger(id) && id > 0 ? await getEmployee(companyId, id) : null;
  if (!target) notFound();
  return target;
}

export async function saveEmployee(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const existing = formData.get("id") ? await targetOf(admin.companyId, formData) : null;

  const name = text(formData, "name");
  const email = normalizeEmail(formData.get("email"));
  const jobTitle = text(formData, "jobTitle");
  const department = text(formData, "department");
  const role = formData.get("role");
  const managerRaw = text(formData, "managerId");
  const managerId = managerRaw ? Number(managerRaw) : null;

  if (!name || name.length > 100) return { error: "Nama wajib diisi, maksimal 100 karakter." };
  if (!isEmail(email)) return { error: "Format email tidak valid." };
  if (!jobTitle || jobTitle.length > 100) return { error: "Jabatan wajib diisi, maksimal 100 karakter." };
  if (!department || department.length > 100) return { error: "Departemen wajib diisi, maksimal 100 karakter." };
  if (role !== "admin" && role !== "employee") return { error: "Peran tidak dikenal." };

  if (managerId !== null) {
    if (existing && managerId === existing.id) return { error: "Karyawan tidak bisa jadi atasan dirinya sendiri." };
    const manager = Number.isInteger(managerId) ? await getEmployee(admin.companyId, managerId) : null;
    if (!manager?.active) return { error: "Atasan harus karyawan aktif di perusahaan ini." };
  }

  const demotesAdmin = existing?.role === "admin" && existing.active && role !== "admin";
  if (demotesAdmin && (await countActiveAdmins(admin.companyId)) <= 1) return { error: LAST_ADMIN_MESSAGE };

  const fields = { name, email, jobTitle, department, role: role as Role, managerId };
  try {
    if (existing) {
      await db.transaction(async (tx) => {
        await tx.update(users).set(fields).where(and(eq(users.id, existing.id), eq(users.companyId, admin.companyId)));
        if (demotesAdmin) await ensureAdminLeft(tx, admin.companyId);
      });
    } else {
      if (isBillingLocked(admin.company)) return { error: LOCKED_MESSAGE };
      const password = String(formData.get("password") ?? "");
      if (password.length < MIN_PASSWORD_LENGTH) return { error: `Password awal minimal ${MIN_PASSWORD_LENGTH} karakter.` };
      await db.insert(users).values({ ...fields, companyId: admin.companyId, passwordHash: hashPassword(password) });
    }
  } catch (error) {
    if (isUniqueEmailError(error)) return { error: "Email ini sudah dipakai." };
    if (isLastAdminError(error)) return { error: LAST_ADMIN_MESSAGE };
    throw error;
  }

  revalidatePath("/", "layout");
  redirect(existing?.id === admin.id && role !== "admin" ? "/dashboard" : "/karyawan");
}

export async function resetPassword(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const target = await targetOf(admin.companyId, formData);
  const password = String(formData.get("password") ?? "");
  if (password.length < MIN_PASSWORD_LENGTH) return { error: `Password baru minimal ${MIN_PASSWORD_LENGTH} karakter.` };

  await db.update(users).set({ passwordHash: hashPassword(password) }).where(eq(users.id, target.id));
  await deleteUserSessions(target.id);
  if (target.id === admin.id) redirect("/login");
  return { ok: `Password ${target.name} sudah diganti. Sampaikan password baru secara langsung.` };
}

export async function setActive(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const target = await targetOf(admin.companyId, formData);
  const activate = formData.get("active") === "1";

  if (activate) {
    if (target.managerId) {
      const manager = await getEmployee(admin.companyId, target.managerId);
      if (!manager?.active) return { error: "Atasan lamanya sudah nonaktif. Pilih atasan baru dulu, lalu aktifkan lagi." };
    }
    await db.update(users).set({ active: true }).where(eq(users.id, target.id));
  } else {
    if (target.id === admin.id) return { error: "Kamu tidak bisa menonaktifkan akunmu sendiri." };
    if (target.role === "admin" && (await countActiveAdmins(admin.companyId)) <= 1) return { error: LAST_ADMIN_MESSAGE };
    const subordinates = await countSubordinates(target.id);
    if (subordinates > 0) {
      return { error: `${target.name} masih atasan dari ${subordinates} karyawan aktif. Pindahkan dulu bawahannya ke atasan lain.` };
    }
    try {
      await db.transaction(async (tx) => {
        await tx.update(users).set({ active: false }).where(eq(users.id, target.id));
        if (target.role === "admin") await ensureAdminLeft(tx, admin.companyId);
        await tx.delete(sessions).where(eq(sessions.userId, target.id));
        await tx
          .update(leaveRequests)
          .set({ status: "cancelled" })
          .where(and(eq(leaveRequests.userId, target.id), eq(leaveRequests.status, "pending")));
      });
    } catch (error) {
      if (isLastAdminError(error)) return { error: LAST_ADMIN_MESSAGE };
      throw error;
    }
  }

  revalidatePath("/", "layout");
  return { ok: activate ? `${target.name} aktif lagi.` : `${target.name} dinonaktifkan. Cuti yang masih menunggu ikut dibatalkan.` };
}
