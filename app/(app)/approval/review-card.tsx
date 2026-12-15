"use client";

import { useActionState, useState } from "react";
import { reviewLeave } from "@/app/actions";
import type { LeaveRequest } from "@/db/schema";
import { parseDate } from "@/lib/leave";
import { Avatar, StatusBadge, TypeBadge } from "@/components/ui";
import { IconPaperclip } from "@/components/icons";

type Props = {
  request: LeaveRequest;
  employee: { id: number; name: string; jobTitle: string };
  remaining: number | null;
};

const longDate = (s: string) =>
  parseDate(s)?.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) ?? s;

export function ReviewCard({ request, employee, remaining }: Props) {
  const [state, action, pending] = useActionState(reviewLeave, undefined);
  const [rejecting, setRejecting] = useState(false);

  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5">
      <div className="flex items-center justify-between gap-2">
        <TypeBadge type={request.type} />
        <StatusBadge status={request.status} />
      </div>

      <div className="flex items-center gap-3">
        <Avatar name={employee.name} id={employee.id} size={44} />
        <div className="min-w-0">
          <p className="font-semibold">{employee.name}</p>
          <p className="text-sm text-muted">Cuti selama {request.days} hari • {employee.jobTitle}</p>
        </div>
      </div>

      <p className="text-sm">“{request.reason}”</p>
      {request.attachmentPath && (
        <a href={`/lampiran/${request.id}`} target="_blank" className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
          <IconPaperclip /> Lihat surat dokter
        </a>
      )}

      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div><dt className="text-muted">Dari</dt><dd className="font-medium">{longDate(request.startDate)}</dd></div>
        <div><dt className="text-muted">Sampai</dt><dd className="font-medium">{longDate(request.endDate)}</dd></div>
        {remaining !== null && (
          <div className="col-span-2"><dt className="inline text-muted">Sisa saldo tahunan: </dt><dd className="inline font-medium">{remaining} hari</dd></div>
        )}
      </dl>

      <form action={action} className="mt-auto grid gap-3">
        <input type="hidden" name="id" value={request.id} />
        {rejecting && (
          <div>
            <label htmlFor={`note-${request.id}`} className="mb-1.5 block text-sm font-medium">Alasan penolakan</label>
            <textarea id={`note-${request.id}`} name="note" rows={2} className="input" required autoFocus />
          </div>
        )}
        {state?.error && <p role="alert" className="text-sm text-bad">{state.error}</p>}
        {rejecting ? (
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className="btn-outline" onClick={() => setRejecting(false)}>Batal</button>
            <button name="decision" value="reject" className="btn-bad" disabled={pending}>Konfirmasi tolak</button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <button name="decision" value="approve" className="btn-ok" disabled={pending}>Setujui</button>
            <button type="button" className="btn-bad" onClick={() => setRejecting(true)}>Tolak</button>
          </div>
        )}
      </form>
    </article>
  );
}
