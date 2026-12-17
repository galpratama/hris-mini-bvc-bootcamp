export const ANNUAL_QUOTA = 12;
export const MAX_ATTACHMENT_BYTES = 2 * 1024 * 1024;
export const ATTACHMENT_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "application/pdf": "pdf",
};

const SIGNATURES: [string, number[]][] = [
  ["image/png", [0x89, 0x50, 0x4e, 0x47]],
  ["image/jpeg", [0xff, 0xd8, 0xff]],
  ["application/pdf", [0x25, 0x50, 0x44, 0x46]],
];

export function detectAttachmentType(bytes: Uint8Array): string | null {
  return SIGNATURES.find(([, sig]) => sig.every((b, i) => bytes[i] === b))?.[0] ?? null;
}

export const LEAVE_TYPES = {
  annual: { label: "Cuti tahunan", deductsBalance: true, needsAttachment: false },
  sick: { label: "Cuti sakit", deductsBalance: false, needsAttachment: true },
  unpaid: { label: "Izin (tidak dibayar)", deductsBalance: false, needsAttachment: false },
  maternity: { label: "Cuti melahirkan", deductsBalance: false, needsAttachment: false },
} as const;

export type LeaveType = keyof typeof LEAVE_TYPES;
export type LeaveStatus = "pending" | "approved" | "rejected" | "cancelled";

export const STATUS_LABELS: Record<LeaveStatus, string> = {
  pending: "Menunggu",
  approved: "Disetujui",
  rejected: "Ditolak",
  cancelled: "Dibatalkan",
};

export function isLeaveType(value: unknown): value is LeaveType {
  return typeof value === "string" && value in LEAVE_TYPES;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function parseDate(value: string): Date | null {
  if (!ISO_DATE.test(value)) return null;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.getMonth() === m - 1 && date.getDate() === d ? date : null;
}

export function formatDate(date: Date): string {
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${mm}-${dd}`;
}

export function todayISO(): string {
  return formatDate(new Date());
}

export function maternityEnd(start: string): string | null {
  const date = parseDate(start);
  if (!date) return null;
  return formatDate(new Date(date.getFullYear(), date.getMonth() + 3, date.getDate() - 1));
}

export function countDays(type: LeaveType, start: string, end: string): number {
  const from = parseDate(start);
  const to = parseDate(end);
  if (!from || !to || to < from) return 0;
  let count = 0;
  for (const day = new Date(from); day <= to; day.setDate(day.getDate() + 1)) {
    const weekend = day.getDay() === 0 || day.getDay() === 6;
    if (type === "maternity" || !weekend) count++;
  }
  return count;
}

export type LeaveInput = {
  type: LeaveType;
  start: string;
  end: string;
  hasAttachment: boolean;
  annualAvailable: number;
};

export function validateLeave(input: LeaveInput): string | null {
  const from = parseDate(input.start);
  const to = parseDate(input.end);
  if (!from || !to) return "Tanggal mulai dan selesai wajib diisi dengan benar.";
  if (to < from) return "Tanggal selesai tidak boleh sebelum tanggal mulai.";
  if (input.type !== "maternity" && from.getFullYear() !== to.getFullYear()) {
    return "Tanggal mulai dan selesai harus di tahun yang sama.";
  }
  const days = countDays(input.type, input.start, input.end);
  if (days < 1) return "Rentang tanggal hanya berisi akhir pekan.";
  if (LEAVE_TYPES[input.type].deductsBalance && days > input.annualAvailable) {
    return `Saldo cuti tahunan tidak cukup: diminta ${days} hari, tersedia ${input.annualAvailable} hari.`;
  }
  if (LEAVE_TYPES[input.type].needsAttachment && !input.hasAttachment) {
    return "Cuti sakit wajib melampirkan surat dokter.";
  }
  return null;
}

export function formatRange(start: string, end: string): string {
  const fmt = (s: string, withYear: boolean) =>
    parseDate(s)?.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      ...(withYear ? { year: "numeric" } : {}),
    }) ?? s;
  if (start === end) return fmt(start, true);
  const sameYear = start.slice(0, 4) === end.slice(0, 4);
  return `${fmt(start, !sameYear)} – ${fmt(end, true)}`;
}
