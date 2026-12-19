import type { CSSProperties, ReactNode } from "react";
import { ANNUAL_QUOTA } from "@/lib/leave";
import { LEFT } from "@/components/landing/hero-mocks";

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;
const pd = (ms: number) => ({ "--pd": `${ms}ms` }) as CSSProperties;

function Tile({ title, text, children, className = "", delay = 0 }: { title: string; text: string; children: ReactNode; className?: string; delay?: number }) {
  return (
    <article data-reveal style={d(delay)} className={`lift flex flex-col overflow-hidden rounded-3xl border border-line bg-white ${className}`}>
      <div aria-hidden className="relative flex min-h-48 flex-1 items-center justify-center overflow-hidden bg-gradient-to-b from-[#f7f5ff] to-white p-6">
        {children}
      </div>
      <div className="p-6 pt-4">
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="mt-1.5 text-muted">{text}</p>
      </div>
    </article>
  );
}

const PEOPLE = [
  { i: "BS", n: "Budi S.", t: "Tahunan · 2 hari", g: "from-violet to-primary" },
  { i: "SP", n: "Sari P.", t: "Sakit · 1 hari", g: "from-pink to-violet" },
  { i: "DW", n: "Dimas W.", t: "Izin tidak dibayar · 1 hari", g: "from-primary-line to-violet" },
];

export function Bento() {
  return (
    <div className="grid gap-4 md:grid-cols-5">
      <Tile className="md:col-span-3" title="Setujui dalam satu klik" text="Atasan melihat semua pengajuan timnya di satu halaman, lalu menyetujui atau menolak dengan alasan.">
        <div className="flex w-full max-w-md flex-col gap-2.5">
          {PEOPLE.map((p, i) => (
            <div key={p.n} className="pop flex items-center gap-3 rounded-2xl border border-line bg-white px-3 py-2.5 shadow-sm" style={pd(300 + i * 140)}>
              <span className={`grid size-8 place-items-center rounded-full bg-gradient-to-br text-[11px] font-semibold text-white ${p.g}`}>{p.i}</span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{p.n}</p>
                <p className="text-xs text-muted">{p.t}</p>
              </div>
              <span className="rounded-full bg-ok-soft px-2.5 py-1 text-xs font-semibold text-ok-ink">Disetujui</span>
            </div>
          ))}
        </div>
      </Tile>

      <Tile className="md:col-span-2" delay={120} title="Saldo otomatis" text={`${ANNUAL_QUOTA} hari per tahun. Dicek saat mengajukan, dicek ulang saat disetujui. Tidak bisa minus.`}>
        <div className="w-full max-w-xs rounded-2xl border border-line bg-white p-4 shadow-sm">
          <p className="text-xs text-muted">Saldo tersisa</p>
          <p className="text-2xl font-bold tracking-tight">{LEFT} <span className="text-sm font-medium text-muted">hari</span></p>
          <svg viewBox="0 0 200 60" className="mt-2 w-full">
            <path className="mini-draw" pathLength={1} d="M0 8 L40 8 L40 18 L95 18 L95 34 L150 34 L150 44 L200 44" fill="none" stroke="#3b3be3" strokeWidth="2.5" strokeLinejoin="round" />
          </svg>
          <div className="flex justify-between text-[10px] text-muted"><span>Jan</span><span>Apr</span><span>Agu</span><span>Des</span></div>
        </div>
      </Tile>

      <Tile className="md:col-span-2" delay={60} title="Anti bentrok" text="Tanggal yang menabrak pengajuanmu sendiri, yang masih menunggu atau sudah disetujui, langsung ditolak.">
        <div className="grid w-full max-w-[15rem] grid-cols-7 gap-1.5 text-center text-[11px]">
          {["S", "S", "R", "K", "J", "S", "M"].map((h, i) => <span key={i} className="text-muted">{h}</span>)}
          {Array.from({ length: 14 }, (_, i) => {
            const booked = i >= 2 && i <= 4;
            const clash = i === 3 || i === 4;
            return (
              <span
                key={i}
                className={`grid aspect-square place-items-center rounded-lg ${
                  booked ? "bg-primary text-white" : i % 7 >= 5 ? "bg-page text-muted/60" : "bg-white text-ink ring-1 ring-line"
                } ${clash ? "pop ring-2 ring-bad ring-offset-1" : ""}`}
                style={clash ? pd(800) : undefined}
              >
                {i + 1}
              </span>
            );
          })}
          <span className="pop col-span-7 mt-1 rounded-lg bg-bad-soft px-2 py-1 font-medium text-bad-ink" style={pd(1100)}>Bentrok dengan cuti 3–5</span>
        </div>
      </Tile>

      <Tile className="md:col-span-3" delay={180} title="Surat dokter tetap privat" text="Lampiran cuti sakit cuma bisa dibuka karyawan itu dan atasannya. Rekan kerja hanya melihat “Cuti”.">
        <div className="flex flex-wrap items-center justify-center gap-4">
          <div className="pop rounded-2xl border border-line bg-white p-4 shadow-sm" style={pd(300)}>
            <div className="h-2 w-24 rounded bg-page" />
            <div className="mt-2 h-2 w-16 rounded bg-page" />
            <div className="mt-2 h-2 w-20 rounded bg-page" />
            <p className="mt-3 text-xs font-medium">surat-dokter.pdf</p>
          </div>
          <span className="pop grid size-12 place-items-center rounded-2xl bg-primary text-white shadow-lg" style={pd(650)}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="4" y="10" width="16" height="11" rx="2.5" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
          </span>
          <div className="pop grid gap-1.5 text-xs" style={pd(900)}>
            <span className="rounded-full bg-ok-soft px-2.5 py-1 font-medium text-ok-ink">Karyawan ✓</span>
            <span className="rounded-full bg-ok-soft px-2.5 py-1 font-medium text-ok-ink">Atasan ✓</span>
            <span className="rounded-full bg-page px-2.5 py-1 font-medium text-muted">Rekan kerja ✕</span>
          </div>
        </div>
      </Tile>
    </div>
  );
}
