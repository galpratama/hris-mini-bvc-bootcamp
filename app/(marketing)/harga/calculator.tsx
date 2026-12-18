"use client";

import { useState } from "react";
import Link from "next/link";
import { TRY_FREE } from "@/components/pricing";
import { MIN_SEATS, PLANS, formatRupiah, quote } from "@/lib/billing";

export function PriceCalculator() {
  const [people, setPeople] = useState(20);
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
            max={200}
            value={people}
            onChange={(e) => setPeople(Number(e.target.value))}
            className="h-2 flex-1 cursor-pointer accent-primary"
          />
          <input
            type="number"
            min={1}
            max={1000}
            value={people}
            aria-label="Jumlah karyawan"
            onChange={(e) => setPeople(Math.max(1, Math.min(1000, Number(e.target.value) || 1)))}
            className="input w-24 text-center"
          />
        </div>
        <p className="mt-3 text-sm text-muted">
          {people < MIN_SEATS ? `Tagihan minimal ${MIN_SEATS} karyawan, jadi dihitung ${MIN_SEATS}.` : "Hanya karyawan aktif yang dihitung."}
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl bg-page p-5">
          <p className="text-sm text-muted">{PLANS.monthly.label}</p>
          <p className="mt-1 text-3xl font-bold tracking-tight" aria-live="polite">{formatRupiah(monthly.amount)}</p>
          <p className="text-sm text-muted">per bulan</p>
        </div>
        <div className="rounded-xl border border-primary bg-primary-soft p-5">
          <p className="text-sm text-primary">{PLANS.yearly.label}</p>
          <p className="mt-1 text-3xl font-bold tracking-tight" aria-live="polite">{formatRupiah(yearly.amount)}</p>
          <p className="text-sm text-muted">per tahun · hemat {formatRupiah(saving)}</p>
        </div>
        <Link href="/daftar" className="btn-primary sm:col-span-2">{TRY_FREE}</Link>
      </div>
    </div>
  );
}
