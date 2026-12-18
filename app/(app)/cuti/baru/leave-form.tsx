"use client";

import { startTransition, useActionState, useState } from "react";
import Link from "next/link";
import { submitLeave } from "@/app/actions";
import { Card } from "@/components/ui";
import {
  ATTACHMENT_TYPES,
  LEAVE_TYPES,
  MAX_ATTACHMENT_BYTES,
  countDays,
  maternityEnd,
  validateLeave,
  type LeaveType,
} from "@/lib/leave";

function checkFile(file: File | undefined) {
  if (!file) return null;
  if (!ATTACHMENT_TYPES[file.type]) return "Lampiran harus JPG, PNG atau PDF.";
  if (file.size > MAX_ATTACHMENT_BYTES) return `Lampiran ${(file.size / 1024 / 1024).toFixed(1)} MB, maksimal 2 MB.`;
  return null;
}

export function LeaveForm({ annualAvailable }: { annualAvailable: number }) {
  const [state, action, pending] = useActionState(submitLeave, undefined);
  const [type, setType] = useState<LeaveType>("annual");
  const [start, setStart] = useState("");
  const [endInput, setEndInput] = useState("");
  const [hasFile, setHasFile] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  const isMaternity = type === "maternity";
  const end = isMaternity ? (maternityEnd(start) ?? "") : endInput;
  const days = countDays(type, start, end);
  const needsFile = LEAVE_TYPES[type].needsAttachment;
  const problem =
    (needsFile && fileError) ||
    (start && end ? validateLeave({ type, start, end, hasAttachment: hasFile, annualAvailable }) : null);
  const deducts = LEAVE_TYPES[type].deductsBalance;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (needsFile && fileError) return;
        const data = new FormData(event.currentTarget);
        startTransition(() => action(data));
      }}
      className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start"
    >
      <Card>
        <div className="grid gap-5">
          <div>
            <span className="mb-2 block text-sm font-medium">Jenis cuti</span>
            <div className="grid grid-cols-2 gap-2 rounded-xl border border-line bg-page p-1 sm:grid-cols-4" role="radiogroup">
              {(Object.keys(LEAVE_TYPES) as LeaveType[]).map((key) => (
                <label
                  key={key}
                  className={`cursor-pointer rounded-lg px-3 py-2.5 text-center text-sm transition has-focus-visible:ring-4 has-focus-visible:ring-primary-soft ${
                    type === key ? "bg-white font-semibold text-primary shadow-sm" : "text-muted hover:text-ink"
                  }`}
                >
                  <input type="radio" name="type" value={key} checked={type === key} onChange={() => setType(key)} className="sr-only" />
                  {LEAVE_TYPES[key].label}
                </label>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="start" className="mb-1.5 block text-sm font-medium">Tanggal mulai</label>
              <input id="start" name="start" type="date" className="input" value={start} onChange={(e) => setStart(e.target.value)} required />
            </div>
            <div>
              <label htmlFor="end" className="mb-1.5 block text-sm font-medium">Tanggal selesai</label>
              <input
                id="end"
                name="end"
                type="date"
                className="input"
                value={end}
                min={start || undefined}
                onChange={(e) => setEndInput(e.target.value)}
                disabled={isMaternity}
                required={!isMaternity}
              />
              {isMaternity && <p className="mt-1 text-sm text-muted">Otomatis 3 bulan dari tanggal mulai.</p>}
            </div>
          </div>

          <div>
            <label htmlFor="reason" className="mb-1.5 block text-sm font-medium">Alasan</label>
            <textarea id="reason" name="reason" rows={3} maxLength={500} className="input" required />
          </div>

          {LEAVE_TYPES[type].needsAttachment && (
            <div>
              <label htmlFor="attachment" className="mb-1.5 block text-sm font-medium">Surat dokter</label>
              <input
                id="attachment"
                name="attachment"
                type="file"
                accept="image/jpeg,image/png,application/pdf"
                className="input file:mr-3 file:rounded-lg file:border-0 file:bg-primary-soft file:px-3 file:py-1.5 file:font-medium file:text-primary"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  setHasFile(Boolean(file));
                  setFileError(checkFile(file));
                }}
              />
              {fileError ? (
                <p role="alert" className="mt-1 text-sm text-bad">{fileError}</p>
              ) : (
                <p className="mt-1 text-sm text-muted">JPG, PNG atau PDF, maksimal 2 MB.</p>
              )}
            </div>
          )}

          {state?.error && (
            <p role="alert" className="rounded-xl bg-bad-soft px-4 py-3 text-sm text-bad-ink">{state.error}</p>
          )}

          <div className="flex flex-wrap gap-2">
            <button className="btn-primary" disabled={pending || Boolean(needsFile && fileError)}>{pending ? "Mengirim…" : "Kirim pengajuan"}</button>
            <Link href="/dashboard" className="btn-outline">Batal</Link>
          </div>
        </div>
      </Card>

      <Card title="Ringkasan" className="lg:sticky lg:top-6">
        <p className="text-5xl font-bold tracking-tight">
          {days}
          <span className="ml-1 text-xl font-semibold text-muted">{isMaternity ? "hari kalender" : "hari kerja"}</span>
        </p>
        {!isMaternity && <p className="mt-1 text-sm text-muted">Sabtu dan Minggu tidak dihitung.</p>}
        <dl className="mt-5 grid gap-3 border-t border-line pt-4 text-sm">
          <div className="flex justify-between gap-3"><dt className="text-muted">Saldo bisa diajukan</dt><dd className="font-semibold">{annualAvailable} hari</dd></div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Setelah disetujui</dt>
            <dd className="font-semibold">{deducts ? `${Math.max(annualAvailable - days, 0)} hari` : "Tidak memotong saldo"}</dd>
          </div>
        </dl>
        {problem && <p className="mt-4 rounded-xl border border-bad px-3 py-2 text-sm text-bad">{problem}</p>}
        {start && end && !problem && (
          <p className="mt-4 rounded-xl bg-ok-soft px-3 py-2 text-sm text-ok-ink">Lolos pengecekan, siap dikirim.</p>
        )}
      </Card>
    </form>
  );
}
