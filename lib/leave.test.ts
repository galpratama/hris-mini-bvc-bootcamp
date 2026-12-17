import { test } from "node:test";
import assert from "node:assert/strict";
import { countDays, detectAttachmentType, maternityEnd, parseDate, validateLeave } from "./leave";

const base = { hasAttachment: false, annualAvailable: 12 };

test("menghitung hari kerja, akhir pekan tidak dihitung", () => {
  assert.equal(countDays("annual", "2026-12-18", "2026-12-21"), 2);
  assert.equal(countDays("annual", "2026-12-24", "2026-12-28"), 3);
  assert.equal(countDays("annual", "2026-12-19", "2026-12-20"), 0);
});

test("cuti melahirkan pakai hari kalender dan selesai otomatis 3 bulan", () => {
  assert.equal(maternityEnd("2026-03-01"), "2026-05-31");
  assert.equal(maternityEnd("2026-11-01"), "2027-01-31");
  assert.equal(countDays("maternity", "2026-03-01", "2026-05-31"), 92);
});

test("tanggal tidak valid ditolak", () => {
  assert.equal(parseDate("2026-02-30"), null);
  assert.equal(parseDate("abc"), null);
  assert.match(validateLeave({ ...base, type: "annual", start: "", end: "2026-12-01" })!, /wajib/);
});

test("aturan validasi", () => {
  assert.match(validateLeave({ ...base, type: "annual", start: "2026-12-10", end: "2026-12-01" })!, /sebelum/);
  assert.match(validateLeave({ ...base, type: "annual", start: "2026-12-30", end: "2027-01-04" })!, /tahun yang sama/);
  assert.equal(validateLeave({ ...base, type: "maternity", start: "2026-11-01", end: "2027-01-31" }), null);
  assert.match(validateLeave({ ...base, type: "annual", start: "2026-12-19", end: "2026-12-20" })!, /akhir pekan/);
  assert.match(validateLeave({ ...base, annualAvailable: 2, type: "annual", start: "2026-12-14", end: "2026-12-16" })!, /tidak cukup/);
  assert.equal(validateLeave({ ...base, annualAvailable: 2, type: "unpaid", start: "2026-12-14", end: "2026-12-16" }), null);
  assert.match(validateLeave({ ...base, type: "sick", start: "2026-12-14", end: "2026-12-14" })!, /surat dokter/);
  assert.equal(validateLeave({ ...base, hasAttachment: true, type: "sick", start: "2026-12-14", end: "2026-12-14" }), null);
});

test("jenis lampiran dicek dari isi file, bukan dari nama atau MIME kiriman browser", () => {
  assert.equal(detectAttachmentType(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d])), "image/png");
  assert.equal(detectAttachmentType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0])), "image/jpeg");
  assert.equal(detectAttachmentType(new TextEncoder().encode("%PDF-1.7")), "application/pdf");
  assert.equal(detectAttachmentType(new TextEncoder().encode("<script>alert(1)</script>")), null);
  assert.equal(detectAttachmentType(new Uint8Array([])), null);
});
