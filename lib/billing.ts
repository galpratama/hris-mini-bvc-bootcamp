export const TRIAL_DAYS = 14;
export const GRACE_DAYS = 7;
export const MIN_SEATS = 5;
export const MAX_TEAM = 500;
export const INVOICE_EXPIRY_HOURS = 24;

export const PLANS = {
  monthly: { label: "Bulanan", months: 1, pricePerSeatMonth: 12_000 },
  yearly: { label: "Tahunan", months: 12, pricePerSeatMonth: 10_000 },
} as const;

export type Cycle = keyof typeof PLANS;
export type InvoiceStatus = "pending" | "paid" | "expired";
export type BillingState = "trial" | "active" | "past_due" | "suspended";

export const isCycle = (value: unknown): value is Cycle => typeof value === "string" && value in PLANS;

const DAY_MS = 24 * 60 * 60 * 1000;

export function addDays(date: Date, days: number) {
  return new Date(date.getTime() + days * DAY_MS);
}

export function addMonths(date: Date, months: number) {
  const next = new Date(date);
  next.setUTCMonth(next.getUTCMonth() + months);
  return next;
}

export const billableSeats = (activeEmployees: number) => Math.max(activeEmployees, MIN_SEATS);

export function quote(cycle: Cycle, activeEmployees: number) {
  const plan = PLANS[cycle];
  const seats = billableSeats(activeEmployees);
  const pricePerSeat = plan.pricePerSeatMonth * plan.months;
  return { seats, pricePerSeat, amount: seats * pricePerSeat, months: plan.months };
}

export type BillingDates = { createdAt: string; trialEndsAt: string | null; paidUntil: string | null };

export function trialEnd(company: BillingDates) {
  return company.trialEndsAt ? new Date(company.trialEndsAt) : addDays(new Date(company.createdAt), TRIAL_DAYS);
}

export function billingStatus(company: BillingDates, now = new Date()) {
  const trial = trialEnd(company);
  const paid = company.paidUntil ? new Date(company.paidUntil) : null;
  const coveredUntil = paid && paid > trial ? paid : trial;
  const graceUntil = addDays(coveredUntil, GRACE_DAYS);

  let state: BillingState;
  if (paid && paid > now) state = "active";
  else if (trial > now) state = "trial";
  else if (graceUntil > now) state = "past_due";
  else state = "suspended";

  return { state, coveredUntil, graceUntil, daysLeft: Math.ceil((coveredUntil.getTime() - now.getTime()) / DAY_MS) };
}

export function nextPeriod(company: BillingDates, cycle: Cycle, now = new Date()) {
  const { coveredUntil } = billingStatus(company, now);
  const start = coveredUntil > now ? coveredUntil : now;
  return { start, end: addMonths(start, PLANS[cycle].months) };
}

export const formatRupiah = (amount: number) => `Rp${amount.toLocaleString("id-ID")}`;

export const formatDay = (date: Date | string) =>
  new Date(date).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" });

export const LOCKED_MESSAGE = "Akun perusahaan dibatasi karena tagihan belum dibayar. Admin bisa melunasinya di menu Tagihan.";

export const isBillingLocked = (company: BillingDates, now = new Date()) => billingStatus(company, now).state === "suspended";
