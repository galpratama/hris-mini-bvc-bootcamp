"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { TRY_FREE } from "@/components/pricing";
import { MAX_TEAM as MAX, MIN_SEATS, PLANS, formatRupiah, quote } from "@/lib/billing";

const clamp = (n: number) => Math.min(MAX, Math.max(1, Math.round(n)));

export function PriceCalculator() {
  const [people, setPeople] = useState(20);
  const [draft, setDraft] = useState("20");
  const set = (n: number) => {
    const v = clamp(n);
    setPeople(v);
    setDraft(String(v));
  };
  const n = Number(draft);
  const empty = draft.trim() === "" || !Number.isFinite(n) || n < 1;
  const tooMany = !empty && Math.round(n) > MAX;
  const invalid = empty || tooMany;
  const commit = () => (empty ? setDraft(String(people)) : set(n));
  const [spoken, setSpoken] = useState(people);
  useEffect(() => {
    const t = setTimeout(() => setSpoken(people), 500);
    return () => clearTimeout(t);
  }, [people]);
  const monthly = quote("monthly", people);
  const yearly = quote("yearly", people);
  const saving = monthly.amount * 12 - yearly.amount;

  return (
    <div className="grid gap-6 rounded-2xl border border-line bg-white p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:p-8">
      <div>
        <label htmlFor="people" className="font-semibold">Berapa karyawan di timmu?</label>
        <div className="mt-4 flex items-center gap-4">
          <input
            id="people"
            type="range"
            min={1}
            max={MAX}
            value={people}
            onChange={(e) => set(Number(e.target.value))}
            aria-valuetext={`${people} karyawan`}
            className="h-11 flex-1 cursor-pointer accent-primary"
          />
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX}
            step={1}
            value={draft}
            aria-label="Jumlah karyawan"
            onChange={(e) => {
              setDraft(e.target.value);
              const n = Number(e.target.value);
              if (e.target.value !== "" && Number.isFinite(n) && n >= 1) setPeople(clamp(n));
            }}
            onBlur={commit}
            onKeyDown={(e) => e.key === "Enter" && commit()}
            aria-invalid={invalid || undefined}
            aria-describedby="people-hint"
            className="input w-24 text-center"
          />
        </div>
        <p id="people-hint" className={`mt-3 text-sm ${invalid ? "text-bad" : "text-[#575b69]"}`}>
          {empty ? `Isi minimal 1 karyawan. Harga di samping masih untuk ${people} karyawan.` : tooMany ? `Maksimal ${MAX} karyawan di kalkulator. Harga di samping untuk ${MAX} karyawan.` : people < MIN_SEATS ? `Tagihan minimal ${MIN_SEATS} karyawan, jadi dihitung ${MIN_SEATS}.` : "Hanya karyawan aktif yang dihitung."}
        </p>
      </div>
      <p aria-live="polite" className="sr-only">
        {spoken} karyawan: {formatRupiah(quote("monthly", spoken).amount)} per bulan, atau {formatRupiah(quote("yearly", spoken).amount)} per tahun.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className={`rounded-xl bg-page p-5 transition-opacity ${invalid ? "opacity-70" : ""}`}>
          <p className="text-sm text-muted">{PLANS.monthly.label}</p>
          <p className="mt-1 text-3xl font-bold tracking-tight">{formatRupiah(monthly.amount)}</p>
          <p className="text-sm text-muted">per bulan</p>
        </div>
        <div className={`rounded-xl border border-primary bg-primary-soft p-5 transition-opacity ${invalid ? "opacity-70" : ""}`}>
          <p className="text-sm text-primary">{PLANS.yearly.label}</p>
          <p className="mt-1 text-3xl font-bold tracking-tight">{formatRupiah(yearly.amount)}</p>
          <p className="text-sm text-[#575b69]">per tahun · hemat {formatRupiah(saving)}</p>
        </div>
        <Link href="/daftar" className="btn-primary sm:col-span-2">{TRY_FREE}</Link>
      </div>
    </div>
  );
}
