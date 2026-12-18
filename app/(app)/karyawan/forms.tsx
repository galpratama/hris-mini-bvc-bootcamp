"use client";

import { startTransition, useActionState, useState } from "react";
import Link from "next/link";
import { resetPassword, saveEmployee, setActive } from "@/app/employee-actions";
import type { FormState } from "@/app/actions";
import type { Role } from "@/db/schema";
import { Card } from "@/components/ui";

type Employee = {
  id: number;
  name: string;
  email: string;
  jobTitle: string;
  department: string;
  role: Role;
  managerId: number | null;
};

function Message({ state }: { state: FormState }) {
  if (state?.error) return <p role="alert" className="rounded-xl bg-bad-soft px-3 py-2 text-sm text-bad-ink">{state.error}</p>;
  if (state?.ok) return <p role="status" className="rounded-xl bg-ok-soft px-3 py-2 text-sm text-ok-ink">{state.ok}</p>;
  return null;
}

function submitWithoutReset(action: (data: FormData) => void) {
  return (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => action(data));
  };
}

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      {children}
    </div>
  );
}

export function EmployeeForm({
  employee,
  managers,
  departments,
}: {
  employee?: Employee;
  managers: { id: number; name: string; jobTitle: string }[];
  departments: string[];
}) {
  const [state, action, pending] = useActionState(saveEmployee, undefined);
  const managerGone = Boolean(employee?.managerId) && !managers.some((m) => m.id === employee?.managerId);
  const [managerId, setManagerId] = useState(
    employee ? (managerGone ? "" : String(employee.managerId ?? "")) : String(managers[0]?.id ?? ""),
  );
  const [role, setRole] = useState<Role>(employee?.role ?? "employee");

  return (
    <Card>
      <form onSubmit={submitWithoutReset(action)} className="grid gap-5">
        {employee && <input type="hidden" name="id" value={employee.id} />}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="name" label="Nama">
            <input id="name" name="name" className="input" defaultValue={employee?.name} maxLength={100} required />
          </Field>
          <Field id="email" label="Email">
            <input id="email" name="email" type="email" className="input" defaultValue={employee?.email} autoComplete="off" required />
          </Field>
          <Field id="jobTitle" label="Jabatan">
            <input id="jobTitle" name="jobTitle" className="input" defaultValue={employee?.jobTitle} maxLength={100} required />
          </Field>
          <Field id="department" label="Departemen">
            <input id="department" name="department" list="departments" className="input" defaultValue={employee?.department} maxLength={100} required />
            <datalist id="departments">
              {departments.map((d) => <option key={d} value={d} />)}
            </datalist>
          </Field>
        </div>

        <Field id="managerId" label="Atasan">
          <select id="managerId" name="managerId" className="input" value={managerId} onChange={(e) => setManagerId(e.target.value)}>
            <option value="">Tanpa atasan</option>
            {managers.map((m) => (
              <option key={m.id} value={m.id}>{m.name} · {m.jobTitle}</option>
            ))}
          </select>
          {managerGone && managerId === "" && (
            <p className="mt-2 rounded-xl bg-bad-soft px-3 py-2 text-sm text-bad-ink">
              Atasan sebelumnya sudah nonaktif. Pilih atasan baru.
            </p>
          )}
          {managerId === "" && (
            <p className="mt-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">
              Tanpa atasan, cuti orang ini akan langsung disetujui.
            </p>
          )}
        </Field>

        <div>
          <span className="mb-1.5 block text-sm font-medium">Peran</span>
          <div className="grid grid-cols-2 gap-2 rounded-xl border border-line bg-page p-1 sm:max-w-sm" role="radiogroup" aria-label="Peran">
            {(["employee", "admin"] as const).map((r) => (
              <label
                key={r}
                className={`cursor-pointer rounded-lg px-3 py-2.5 text-center text-sm transition has-focus-visible:ring-4 has-focus-visible:ring-primary-soft ${
                  role === r ? "bg-white font-semibold text-primary shadow-sm" : "text-muted hover:text-ink"
                }`}
              >
                <input type="radio" name="role" value={r} checked={role === r} onChange={() => setRole(r)} className="sr-only" />
                {r === "admin" ? "Admin" : "Karyawan"}
              </label>
            ))}
          </div>
          {role === "admin" && <p className="mt-2 text-sm text-muted">Admin bisa mengelola semua karyawan di perusahaan ini.</p>}
        </div>

        {!employee && (
          <Field id="password" label="Password awal (minimal 8 karakter)">
            <input id="password" name="password" type="password" className="input" minLength={8} autoComplete="new-password" required />
            <p className="mt-2 text-sm text-muted">Setelah disimpan, sampaikan email dan password ini ke karyawan secara langsung.</p>
          </Field>
        )}

        <Message state={state} />
        <div className="flex flex-wrap gap-2">
          <button className="btn-primary" disabled={pending}>{pending ? "Menyimpan…" : employee ? "Simpan perubahan" : "Simpan"}</button>
          <Link href="/karyawan" className="btn-outline">Batal</Link>
        </div>
      </form>
    </Card>
  );
}

export function ResetPasswordForm({ id, name, isSelf }: { id: number; name: string; isSelf: boolean }) {
  const [state, action, pending] = useActionState(resetPassword, undefined);
  return (
    <Card title="Reset password">
      <form action={action} className="grid gap-3">
        <input type="hidden" name="id" value={id} />
        <Field id="new-password" label="Password baru (minimal 8 karakter)">
          <input id="new-password" name="password" type="password" className="input" minLength={8} autoComplete="new-password" required />
        </Field>
        <p className="text-sm text-muted">
          {isSelf ? "Ini akunmu sendiri. Setelah diganti, kamu akan keluar dan perlu login lagi." : `${name} akan otomatis keluar dari semua perangkat.`}
        </p>
        <Message state={state} />
        <button className="btn-outline justify-self-start" disabled={pending}>{pending ? "Mengganti…" : "Reset password"}</button>
      </form>
    </Card>
  );
}

export function StatusForm({ id, name, active, isSelf }: { id: number; name: string; active: boolean; isSelf: boolean }) {
  const [state, action, pending] = useActionState(setActive, undefined);
  return (
    <Card title="Status">
      <form action={action} className="grid gap-3">
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="active" value={active ? "0" : "1"} />
        <p className="text-sm text-muted">
          {active
            ? isSelf
              ? "Kamu tidak bisa menonaktifkan akunmu sendiri."
              : `Kalau dinonaktifkan, ${name} tidak bisa login dan cutinya yang masih menunggu akan dibatalkan. Riwayatnya tetap tersimpan.`
            : `${name} sedang nonaktif dan tidak bisa login.`}
        </p>
        <Message state={state} />
        {!(active && isSelf) && (
          <button className={`${active ? "btn-bad" : "btn-ok"} justify-self-start`} disabled={pending}>
            {active ? "Nonaktifkan" : "Aktifkan lagi"}
          </button>
        )}
      </form>
    </Card>
  );
}
