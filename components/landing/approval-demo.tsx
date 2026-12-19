"use client";

import { useEffect, useRef, useState } from "react";
import { ANNUAL_QUOTA } from "@/lib/leave";

type Phase = "pending" | "approving" | "approved";

const START = ANNUAL_QUOTA;
const DAYS = 3;

export function ApprovalDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>("pending");
  const [balance, setBalance] = useState(START);
  const [run, setRun] = useState(0);
  const [announce, setAnnounce] = useState(false);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timers: number[] = [];
    const play = () => {
      if (reduce) {
        setStill(true);
        setPhase("approved");
        setBalance(START - DAYS);
        return;
      }
      timers.push(window.setTimeout(() => setPhase("approving"), 900));
      timers.push(window.setTimeout(() => setPhase("approved"), 1500));
      for (let i = 1; i <= DAYS; i++) {
        timers.push(window.setTimeout(() => setBalance(START - i), 1500 + i * 180));
      }
    };
    if (!("IntersectionObserver" in window)) {
      play();
      return () => timers.forEach(clearTimeout);
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        play();
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
    };
  }, [run]);

  const replay = () => {
    cardRef.current?.focus();
    setAnnounce(true);
    setPhase("pending");
    setBalance(START);
    setRun((n) => n + 1);
  };

  const approved = phase === "approved";

  return (
    <div ref={ref} role="group" aria-label="Contoh approval cuti" className="relative">
      <p aria-live="polite" className="sr-only">{approved && announce ? `Contoh: cuti disetujui, sisa saldo ${balance} hari.` : ""}</p>
      <div ref={cardRef} tabIndex={-1} className="glass-card p-5 outline-none focus-visible:ring-2 focus-visible:ring-primary sm:p-6">
        <span className="mb-4 inline-flex rounded-full bg-page px-2.5 py-0.5 text-[11px] font-medium tracking-wide text-muted uppercase">{still ? "Contoh tampilan" : "Contoh tampilan · diputar otomatis"}</span>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span aria-hidden className="grid size-11 place-items-center rounded-full bg-gradient-to-br from-violet to-primary font-semibold text-white">RA</span>
            <div>
              <p className="font-semibold">Rina Anggraini</p>
              <p className="text-sm text-muted">Desainer · Tim Produk</p>
            </div>
          </div>
          <span
            aria-hidden
            className={`min-w-[5.5rem] shrink-0 rounded-full px-2.5 py-1 text-center text-xs font-semibold whitespace-nowrap transition-colors duration-500 ${
              approved ? "bg-ok-soft text-ok-ink" : "bg-[#fff4d6] text-[#8a5a00]"
            }`}
          >
            {approved ? "Disetujui" : "Menunggu"}
          </span>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-3 rounded-2xl sm:grid-cols-3 bg-page p-4 text-sm">
          <div>
            <dt className="text-muted">Jenis</dt>
            <dd className="mt-0.5 font-semibold">Tahunan</dd>
          </div>
          <div>
            <dt className="text-muted">Tanggal</dt>
            <dd className="mt-0.5 font-semibold">Rabu–Jumat</dd>
          </div>
          <div>
            <dt className="text-muted">Lama</dt>
            <dd className="mt-0.5 font-semibold">{DAYS} hari kerja</dd>
          </div>
        </dl>
        <p className="mt-4 text-sm text-muted">“Pulang kampung, acara keluarga.”</p>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <p className="sr-only">Alur contoh: atasan menyetujui cuti {DAYS} hari ini, lalu sisa saldo cuti tahunan Rina turun dari {START} ke {START - DAYS} hari.</p>
          <p aria-hidden className="text-sm">
            Sisa saldo{" "}
            <b className={`tabular-nums transition-colors ${approved ? "text-primary" : ""}`}>{balance}</b> hari
          </p>
          <div aria-hidden className="flex cursor-default gap-2 opacity-80">
            <span className="inline-flex items-center rounded-full border border-bad/30 px-3.5 py-2 text-sm font-semibold whitespace-nowrap text-bad-ink select-none">Tolak</span>
            <span
              className={`inline-flex min-w-[7.5rem] items-center justify-center rounded-full px-3.5 py-2 text-sm font-semibold whitespace-nowrap text-ok-ink transition-all duration-300 select-none ${
                phase === "approving" ? "scale-95 bg-ok-soft/70" : "bg-ok-soft"
              }`}
            >
              {approved ? "✓ Disetujui" : "Setujui"}
            </span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={replay}
        disabled={!approved}
        className="mt-2 inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-medium text-muted transition outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-primary disabled:invisible"
      >
        <span aria-hidden>↻</span> Putar ulang
      </button>
    </div>
  );
}
