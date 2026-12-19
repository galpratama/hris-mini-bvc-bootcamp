import { MIN_SEATS, PLANS, TRIAL_DAYS, formatRupiah, type Cycle } from "@/lib/billing";

export const FEATURES = [
  "Pengajuan cuti tahunan, sakit, izin tidak dibayar & melahirkan",
  "Approval atasan satu klik",
  "Saldo cuti terhitung otomatis",
  "Unggah surat dokter (hanya karyawan & atasannya)",
  "Kelola karyawan, atasan & admin",
  "Data tiap perusahaan terpisah",
];

const COPY: Record<Cycle, { note: string; badge?: string }> = {
  monthly: { note: "Ditagih tiap bulan. Bisa berhenti kapan saja." },
  yearly: { note: "Ditagih sekali setahun.", badge: `Hemat ${Math.round((1 - PLANS.yearly.pricePerSeatMonth / PLANS.monthly.pricePerSeatMonth) * 100)}%` },
};

export function PlanCard({
  cycle,
  children,
  highlight = false,
  as: Heading = "h3",
}: {
  cycle: Cycle;
  children?: React.ReactNode;
  highlight?: boolean;
  as?: "h2" | "h3";
}) {
  const plan = PLANS[cycle];
  const copy = COPY[cycle];
  return (
    <div
      className={`relative flex flex-col gap-4 rounded-2xl border bg-white p-6 ${
        highlight ? "border-primary shadow-[0_18px_40px_-24px_rgba(59,59,227,.6)]" : "border-line"
      }`}
    >
      {copy.badge && (
        <span className="absolute -top-3 right-6 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white">{copy.badge}</span>
      )}
      <div>
        <Heading className="font-semibold">{plan.label}</Heading>
        <p className="mt-2 text-4xl font-bold tracking-tight">
          {formatRupiah(plan.pricePerSeatMonth)}
          <span className="text-base font-medium text-muted"> /karyawan/bulan</span>
        </p>
        <p className="mt-1 text-sm text-muted">{copy.note}</p>
      </div>
      <ul className="grid gap-2 text-sm">
        {FEATURES.map((f) => (
          <li key={f} className="flex gap-2">
            <span aria-hidden className="text-ok">✓</span>
            {f}
          </li>
        ))}
      </ul>
      <p className="text-sm text-muted">
        Minimal {MIN_SEATS} karyawan ({formatRupiah(plan.pricePerSeatMonth * MIN_SEATS * plan.months)}/{plan.months === 1 ? "bulan" : "tahun"}).
      </p>
      {children && <div className="mt-auto">{children}</div>}
    </div>
  );
}

export const TRY_FREE = `Coba gratis ${TRIAL_DAYS} hari`;

export const PLAN_LATER = "Paket dipilih setelah masa coba, dari menu Tagihan.";

export const TRIAL_LINE = `Gratis ${TRIAL_DAYS} hari untuk semua fitur. Tanpa kartu kredit.`;
