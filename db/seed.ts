import { eq } from "drizzle-orm";
import { db } from "./index";
import { attachments, billingInvoices, companies, leaveRequests, loginFailures, paymentEvents, sessions, users, type Role } from "./schema";
import { addDays, addMonths, quote } from "../lib/billing";
import { hashPassword } from "../lib/password";
import { countDays, type LeaveStatus, type LeaveType } from "../lib/leave";

const password = process.env.SEED_PASSWORD;
if (!password || password.length < 12) {
  console.error("SEED_PASSWORD wajib diisi di .env, minimal 12 karakter. Jangan pakai password yang pernah di-commit.");
  process.exit(1);
}

const url = process.env.DATABASE_URL ?? "file:local.db";
if (!url.startsWith("file:") && !process.argv.includes("--force")) {
  console.error(`Seed menghapus SEMUA data. DATABASE_URL bukan database lokal (${new URL(url).host}).`);
  console.error("Jalankan dengan --force hanya kalau kamu memang mau mengosongkan database ini.");
  process.exit(1);
}

type Person = { key: string; name: string; jobTitle: string; department: string; manager: string | null; role?: Role };

const tenants: { name: string; domain: string; trialEndsInDays: number; paid?: boolean; people: Person[] }[] = [
  {
    name: "PT Maju Jaya",
    domain: "majujaya.test",
    trialEndsInDays: -20,
    paid: true,
    people: [
      { key: "rina", name: "Rina Wijaya", jobTitle: "Direktur", department: "Direksi", manager: null, role: "admin" },
      { key: "budi", name: "Budi Santoso", jobTitle: "Engineering Manager", department: "Engineering", manager: "rina" },
      { key: "sari", name: "Sari Lestari", jobTitle: "Design Lead", department: "Design", manager: "rina" },
      { key: "andi", name: "Andi Pratama", jobTitle: "Frontend Developer", department: "Engineering", manager: "budi" },
      { key: "fajar", name: "Fajar Nugroho", jobTitle: "Backend Developer", department: "Engineering", manager: "budi" },
      { key: "rizky", name: "Rizky Hidayat", jobTitle: "QA Engineer", department: "Engineering", manager: "budi" },
      { key: "dewi", name: "Dewi Anggraini", jobTitle: "UI Designer", department: "Design", manager: "sari" },
      { key: "maya", name: "Maya Putri", jobTitle: "UX Researcher", department: "Design", manager: "sari" },
    ],
  },
  {
    name: "CV Sinar Abadi",
    domain: "sinarabadi.test",
    trialEndsInDays: 2,
    people: [
      { key: "agus", name: "Agus Salim", jobTitle: "Pemilik", department: "Manajemen", manager: null, role: "admin" },
      { key: "lina", name: "Lina Marlina", jobTitle: "Staf Keuangan", department: "Keuangan", manager: "agus" },
      { key: "tono", name: "Tono Saputra", jobTitle: "Staf Gudang", department: "Operasional", manager: "agus" },
    ],
  },
];

const requests: { who: string; type: LeaveType; start: string; end: string; reason: string; status: LeaveStatus; note?: string }[] = [
  { who: "andi", type: "annual", start: "2026-10-13", end: "2026-10-16", reason: "Pulang kampung", status: "approved" },
  { who: "andi", type: "unpaid", start: "2026-12-01", end: "2026-12-01", reason: "Urusan keluarga", status: "cancelled" },
  { who: "andi", type: "annual", start: "2026-12-24", end: "2026-12-28", reason: "Libur akhir tahun bareng keluarga", status: "pending" },
  { who: "fajar", type: "annual", start: "2026-11-16", end: "2026-11-18", reason: "Liburan", status: "rejected", note: "Bentrok dengan jadwal rilis" },
  { who: "fajar", type: "annual", start: "2026-12-21", end: "2026-12-23", reason: "Acara keluarga", status: "pending" },
  { who: "dewi", type: "unpaid", start: "2026-12-18", end: "2026-12-18", reason: "Mengurus dokumen", status: "pending" },
  { who: "maya", type: "annual", start: "2026-12-14", end: "2026-12-16", reason: "Liburan", status: "approved" },
  { who: "budi", type: "annual", start: "2026-12-21", end: "2026-12-23", reason: "Liburan akhir tahun", status: "pending" },
  { who: "lina", type: "annual", start: "2026-12-08", end: "2026-12-09", reason: "Acara keluarga", status: "approved" },
  { who: "tono", type: "annual", start: "2026-12-28", end: "2026-12-29", reason: "Pulang kampung", status: "pending" },
];

async function main() {
  await db.delete(sessions);
  await db.delete(attachments);
  await db.delete(loginFailures);
  await db.delete(leaveRequests);
  await db.delete(users);
  await db.delete(billingInvoices);
  await db.delete(paymentEvents);
  await db.delete(companies);

  const ids = new Map<string, number>();
  const managerOf = new Map<string, string | null>();
  const hash = hashPassword(password!);
  const now = new Date().toISOString();

  for (const t of tenants) {
    const trialEndsAt = addDays(new Date(), t.trialEndsInDays);
    const [company] = await db
      .insert(companies)
      .values({ name: t.name, createdAt: addDays(trialEndsAt, -14).toISOString(), trialEndsAt: trialEndsAt.toISOString() })
      .returning({ id: companies.id });
    for (const p of t.people) {
      const [row] = await db
        .insert(users)
        .values({
          companyId: company.id,
          name: p.name,
          email: `${p.key}@${t.domain}`,
          passwordHash: hash,
          role: p.role ?? "employee",
          jobTitle: p.jobTitle,
          department: p.department,
          managerId: p.manager ? ids.get(p.manager) : null,
        })
        .returning({ id: users.id });
      ids.set(p.key, row.id);
      managerOf.set(p.key, p.manager);
    }
    const owner = t.people.find((p) => p.role === "admin")!;
    await db.update(companies).set({ ownerUserId: ids.get(owner.key) }).where(eq(companies.id, company.id));

    if (t.paid) {
      const q = quote("monthly", t.people.length);
      const periodEnd = addMonths(trialEndsAt, 1).toISOString();
      await db.insert(billingInvoices).values({
        id: `HRIS-${company.id}-seed`,
        companyId: company.id,
        cycle: "monthly",
        seats: q.seats,
        amount: q.amount,
        status: "paid",
        periodStart: trialEndsAt.toISOString(),
        periodEnd,
        createdAt: trialEndsAt.toISOString(),
        expiresAt: addDays(trialEndsAt, 1).toISOString(),
        paidAt: trialEndsAt.toISOString(),
      });
      await db.update(companies).set({ paidUntil: periodEnd }).where(eq(companies.id, company.id));
    }
  }

  for (const r of requests) {
    const reviewed = r.status === "approved" || r.status === "rejected";
    const manager = managerOf.get(r.who);
    await db.insert(leaveRequests).values({
      userId: ids.get(r.who)!,
      type: r.type,
      startDate: r.start,
      endDate: r.end,
      days: countDays(r.type, r.start, r.end),
      reason: r.reason,
      status: r.status,
      reviewerId: reviewed && manager ? ids.get(manager) : null,
      reviewNote: r.note ?? null,
      createdAt: now,
      reviewedAt: reviewed ? now : null,
    });
  }

  const people = tenants.reduce((n, t) => n + t.people.length, 0);
  console.log(`Seed selesai: ${tenants.length} perusahaan, ${people} karyawan, ${requests.length} pengajuan cuti.`);
}

main();
