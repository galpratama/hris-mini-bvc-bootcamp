import { cancelLeave } from "@/app/actions";
import type { LeaveRequest } from "@/db/schema";
import { formatRange } from "@/lib/leave";
import { IconPaperclip } from "./icons";
import { StatusBadge, TypeBadge } from "./ui";

const COLS = "sm:grid sm:grid-cols-[1.2fr_1.4fr_0.6fr_1fr] sm:items-center sm:gap-4";

export function RequestTable({ requests, withActions = false }: { requests: LeaveRequest[]; withActions?: boolean }) {
  if (requests.length === 0) {
    return <p className="py-8 text-center text-muted">Belum ada pengajuan cuti.</p>;
  }
  return (
    <div>
      <div className={`hidden rounded-xl bg-page px-4 py-3 text-sm text-muted ${COLS}`}>
        <span>Jenis</span>
        <span>Tanggal</span>
        <span>Durasi</span>
        <span>Status</span>
      </div>
      <ul className="divide-y divide-line">
        {requests.map((r) => (
          <li key={r.id} className={`flex flex-col gap-2 px-1 py-4 sm:px-4 ${COLS}`}>
            <span><TypeBadge type={r.type} /></span>
            <div className="min-w-0">
              <p className="font-medium">{formatRange(r.startDate, r.endDate)}</p>
              {withActions && <p className="truncate text-sm text-muted">{r.reason}</p>}
              {withActions && r.attachmentPath && (
                <a href={`/lampiran/${r.id}`} target="_blank" className="mt-1 inline-flex items-center gap-1 text-sm text-primary hover:underline">
                  <IconPaperclip /> Surat dokter
                </a>
              )}
            </div>
            <span className="text-sm">{r.days} hari</span>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={r.status} />
              {withActions && r.status === "pending" && (
                <form action={cancelLeave.bind(null, r.id)}>
                  <button className="btn-outline min-h-8 px-3 text-xs">Batalkan</button>
                </form>
              )}
              {withActions && r.reviewNote && (
                <p className={`w-full text-sm ${r.status === "rejected" ? "text-bad" : "text-muted"}`}>“{r.reviewNote}”</p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
