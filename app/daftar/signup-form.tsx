"use client";

import { startTransition, useActionState } from "react";
import { signup } from "@/app/actions";

const FIELDS = [
  { name: "company", label: "Nama perusahaan", autoComplete: "organization", maxLength: 100 },
  { name: "name", label: "Nama lengkap", autoComplete: "name", maxLength: 100 },
  { name: "jobTitle", label: "Jabatan", autoComplete: "organization-title", maxLength: 100, defaultValue: "Pemilik" },
  { name: "email", label: "Email kerja", autoComplete: "email", type: "email" },
  { name: "password", label: "Password (minimal 8 karakter)", autoComplete: "new-password", type: "password", minLength: 8 },
];

export function SignupForm() {
  const [state, action, pending] = useActionState(signup, undefined);
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => action(data));
      }}
      className="space-y-4"
    >
      {FIELDS.map(({ name, label, ...input }) => (
        <div key={name}>
          <label htmlFor={name} className="mb-1.5 block text-sm font-medium">{label}</label>
          <input id={name} name={name} className="input" required {...input} />
        </div>
      ))}
      {state?.error && (
        <p role="alert" className="rounded-xl bg-bad-soft px-3 py-2 text-sm text-bad-ink">{state.error}</p>
      )}
      <button className="btn-primary w-full" disabled={pending}>{pending ? "Mendaftarkan…" : "Daftar & masuk"}</button>
    </form>
  );
}
