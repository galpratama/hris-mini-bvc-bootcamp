"use client";

import { useActionState } from "react";
import { startPayment } from "@/app/billing-actions";
import type { Cycle } from "@/lib/billing";

export function PayButton({ cycle, label, disabled }: { cycle: Cycle; label: string; disabled?: boolean }) {
  const [state, action, pending] = useActionState(startPayment, undefined);
  return (
    <form action={action} className="grid gap-2">
      <input type="hidden" name="cycle" value={cycle} />
      <button className="btn-primary w-full" disabled={pending || disabled}>{pending ? "Membuka pembayaran…" : label}</button>
      {state?.error && <p role="alert" className="rounded-xl bg-bad-soft px-3 py-2 text-sm text-bad-ink">{state.error}</p>}
    </form>
  );
}
