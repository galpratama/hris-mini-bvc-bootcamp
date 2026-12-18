import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const dir = mkdtempSync(path.join(tmpdir(), "hris-isolation-"));
const url = `file:${path.join(dir, "test.db").replaceAll("\\", "/")}`;
process.env.DATABASE_URL = url;
process.env.DATABASE_AUTH_TOKEN = "";

type Data = typeof import("../lib/data");
let data: Data;
let closeDb = () => {};
const ids = { a: 0, b: 0, aAdmin: 0, aStaff: 0, bAdmin: 0, bStaff: 0 };

before(async () => {
  execSync("npx drizzle-kit push --force", { env: { ...process.env, DATABASE_URL: url }, stdio: "ignore" });
  const { db } = await import("./index");
  closeDb = () => db.$client.close();
  const { companies, users, leaveRequests } = await import("./schema");
  data = await import("../lib/data");

  const now = new Date().toISOString();
  const company = async (name: string) =>
    (await db.insert(companies).values({ name, createdAt: now }).returning({ id: companies.id }))[0].id;
  const user = async (companyId: number, email: string, department: string, managerId: number | null) =>
    (
      await db
        .insert(users)
        .values({ companyId, email, name: email, passwordHash: "x", jobTitle: "x", department, managerId, role: managerId ? "employee" : "admin" })
        .returning({ id: users.id })
    )[0].id;
  const leave = (userId: number, status: "approved" | "pending") =>
    db.insert(leaveRequests).values({ userId, type: "annual", startDate: "2026-12-08", endDate: "2026-12-09", days: 2, reason: "x", status, createdAt: now });

  ids.a = await company("A");
  ids.b = await company("B");
  ids.aAdmin = await user(ids.a, "admin@a.test", "Direksi A", null);
  ids.aStaff = await user(ids.a, "staf@a.test", "Gudang A", ids.aAdmin);
  ids.bAdmin = await user(ids.b, "admin@b.test", "Direksi B", null);
  ids.bStaff = await user(ids.b, "staf@b.test", "Gudang B", ids.bAdmin);
  for (const id of [ids.aStaff, ids.bStaff]) {
    await leave(id, "approved");
    await leave(id, "pending");
  }
});

after(() => {
  closeDb();
  try {
    rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  } catch {
    console.warn(`Folder tes sementara tidak bisa dihapus (file dikunci Windows): ${dir}`);
  }
});

test("'Siapa cuti' hanya berisi perusahaan sendiri", async () => {
  const rows = await data.getLeavesInRange(ids.a, "2026-12-01", "2026-12-31");
  assert.equal(rows.length, 1);
  assert.ok(rows.every((r) => r.employee.companyId === ids.a));
});

test("daftar departemen hanya dari perusahaan sendiri", async () => {
  const names = (await data.getDepartments(ids.a)).map((d) => d.name);
  assert.deepEqual(names.sort(), ["Direksi A", "Gudang A"]);
});

test("daftar karyawan, pilihan atasan dan hitungan hanya perusahaan sendiri", async () => {
  const list = await data.listEmployees(ids.a, true);
  assert.ok(list.length === 2 && list.every((r) => r.user.companyId === ids.a));
  const managers = await data.listManagerOptions(ids.a);
  assert.deepEqual(managers.map((m) => m.id).sort(), [ids.aAdmin, ids.aStaff].sort());
  assert.equal(await data.countActiveAdmins(ids.a), 1);
  assert.equal(await data.countActiveEmployees(ids.a), 2);
});

test("membuka karyawan perusahaan lain lewat id tidak menemukan apa-apa", async () => {
  assert.equal(await data.getEmployee(ids.a, ids.bStaff), null);
  assert.equal((await data.getEmployee(ids.a, ids.aStaff))?.companyId, ids.a);
});

test("approval atasan hanya melihat bawahan sendiri", async () => {
  const team = await data.getTeamRequests(ids.aAdmin);
  assert.ok(team.length === 2 && team.every((r) => r.employee.companyId === ids.a));
  assert.equal(await data.countPendingForManager(ids.aAdmin), 1);
});

test("admin terakhir tidak bisa hilang: perubahan yang membuat admin habis dibatalkan (rollback)", async () => {
  const { db } = await import("./index");
  const { users } = await import("./schema");
  const { eq } = await import("drizzle-orm");
  const demote = (id: number) =>
    db.transaction(async (tx) => {
      await tx.update(users).set({ role: "employee" }).where(eq(users.id, id));
      await data.ensureAdminLeft(tx, ids.b);
    });
  await db.update(users).set({ role: "admin" }).where(eq(users.id, ids.bStaff));
  await demote(ids.bStaff);
  await assert.rejects(demote(ids.bAdmin), new RegExp(data.LAST_ADMIN_MESSAGE));
  assert.equal(await data.countActiveAdmins(ids.b), 1);
});
