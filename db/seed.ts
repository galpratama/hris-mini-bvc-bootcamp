import { db } from "./index";
import { attachments, leaveRequests, loginFailures, sessions, users } from "./schema";
import { hashPassword } from "../lib/password";
import { countDays, type LeaveStatus, type LeaveType } from "../lib/leave";

const password = process.env.SEED_PASSWORD;
if (!password || password.length < 12) {
  console.error("SEED_PASSWORD wajib diisi di .env, minimal 12 karakter. Jangan pakai password yang pernah di-commit.");
  process.exit(1);
}

const people = [
  { username: "rina", name: "Rina Wijaya", jobTitle: "Direktur", department: "Direksi", manager: null },
  { username: "budi", name: "Budi Santoso", jobTitle: "Engineering Manager", department: "Engineering", manager: "rina" },
  { username: "sari", name: "Sari Lestari", jobTitle: "Design Lead", department: "Design", manager: "rina" },
  { username: "andi", name: "Andi Pratama", jobTitle: "Frontend Developer", department: "Engineering", manager: "budi" },
  { username: "fajar", name: "Fajar Nugroho", jobTitle: "Backend Developer", department: "Engineering", manager: "budi" },
  { username: "rizky", name: "Rizky Hidayat", jobTitle: "QA Engineer", department: "Engineering", manager: "budi" },
  { username: "dewi", name: "Dewi Anggraini", jobTitle: "UI Designer", department: "Design", manager: "sari" },
  { username: "maya", name: "Maya Putri", jobTitle: "UX Researcher", department: "Design", manager: "sari" },
] as const;

type Username = (typeof people)[number]["username"];

const requests: {
  who: Username;
  type: LeaveType;
  start: string;
  end: string;
  reason: string;
  status: LeaveStatus;
  note?: string;
}[] = [
  { who: "andi", type: "annual", start: "2026-10-13", end: "2026-10-16", reason: "Pulang kampung", status: "approved" },
  { who: "andi", type: "unpaid", start: "2026-12-01", end: "2026-12-01", reason: "Urusan keluarga", status: "cancelled" },
  { who: "andi", type: "annual", start: "2026-12-24", end: "2026-12-28", reason: "Libur akhir tahun bareng keluarga", status: "pending" },
  { who: "fajar", type: "annual", start: "2026-11-16", end: "2026-11-18", reason: "Liburan", status: "rejected", note: "Bentrok dengan jadwal rilis" },
  { who: "fajar", type: "annual", start: "2026-12-21", end: "2026-12-23", reason: "Acara keluarga", status: "pending" },
  { who: "dewi", type: "unpaid", start: "2026-12-18", end: "2026-12-18", reason: "Mengurus dokumen", status: "pending" },
  { who: "maya", type: "annual", start: "2026-12-14", end: "2026-12-16", reason: "Liburan", status: "approved" },
  { who: "budi", type: "annual", start: "2026-12-21", end: "2026-12-23", reason: "Liburan akhir tahun", status: "pending" },
];

async function main() {
  await db.delete(sessions);
  await db.delete(attachments);
  await db.delete(loginFailures);
  await db.delete(leaveRequests);
  await db.delete(users);

  const ids = new Map<string, number>();
  for (const p of people) {
    const [row] = await db
      .insert(users)
      .values({
        name: p.name,
        username: p.username,
        passwordHash: hashPassword(password!),
        jobTitle: p.jobTitle,
        department: p.department,
        managerId: p.manager ? ids.get(p.manager) : null,
      })
      .returning({ id: users.id });
    ids.set(p.username, row.id);
  }

  const managerOf = new Map(people.map((p) => [p.username, p.manager]));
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
      createdAt: new Date().toISOString(),
      reviewedAt: reviewed ? new Date().toISOString() : null,
    });
  }

  console.log(`Seed selesai: ${people.length} karyawan, ${requests.length} pengajuan cuti.`);
}

main();
