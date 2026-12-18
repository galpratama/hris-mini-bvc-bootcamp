import { test } from "node:test";
import assert from "node:assert/strict";
import { billingStatus, nextPeriod, quote } from "./billing";

const now = new Date("2026-12-18T00:00:00Z");
const company = (over: Partial<{ createdAt: string; trialEndsAt: string | null; paidUntil: string | null }> = {}) => ({
  createdAt: "2026-12-10T00:00:00Z",
  trialEndsAt: null,
  paidUntil: null,
  ...over,
});

test("harga: minimum 5 karyawan, tahunan lebih murah per bulan", () => {
  assert.deepEqual(quote("monthly", 3), { seats: 5, pricePerSeat: 12_000, amount: 60_000, months: 1 });
  assert.deepEqual(quote("monthly", 20), { seats: 20, pricePerSeat: 12_000, amount: 240_000, months: 1 });
  assert.deepEqual(quote("yearly", 20), { seats: 20, pricePerSeat: 120_000, amount: 2_400_000, months: 12 });
});

test("status: trial 14 hari dari tanggal daftar kalau trialEndsAt kosong", () => {
  const s = billingStatus(company(), now);
  assert.equal(s.state, "trial");
  assert.equal(s.coveredUntil.toISOString(), "2026-12-24T00:00:00.000Z");
});

test("status: aktif, menunggak 7 hari, lalu dibatasi", () => {
  assert.equal(billingStatus(company({ paidUntil: "2027-01-31T00:00:00Z" }), now).state, "active");
  assert.equal(billingStatus(company({ trialEndsAt: "2026-12-15T00:00:00Z" }), now).state, "past_due");
  assert.equal(billingStatus(company({ trialEndsAt: "2026-12-11T00:00:01Z" }), now).state, "past_due");
  assert.equal(billingStatus(company({ trialEndsAt: "2026-12-10T00:00:00Z" }), now).state, "suspended");
});

test("periode berikutnya mulai setelah masa yang sudah dibayar/trial, atau hari ini kalau sudah lewat", () => {
  const p1 = nextPeriod(company({ trialEndsAt: "2026-12-24T00:00:00Z" }), "monthly", now);
  assert.equal(p1.start.toISOString(), "2026-12-24T00:00:00.000Z");
  assert.equal(p1.end.toISOString(), "2027-01-24T00:00:00.000Z");
  const p2 = nextPeriod(company({ trialEndsAt: "2026-12-01T00:00:00Z" }), "yearly", now);
  assert.equal(p2.start.toISOString(), now.toISOString());
  assert.equal(p2.end.toISOString(), "2027-12-18T00:00:00.000Z");
});
