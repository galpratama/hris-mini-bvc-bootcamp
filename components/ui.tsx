import { LEAVE_TYPES, STATUS_LABELS, type LeaveStatus, type LeaveType } from "@/lib/leave";

const AVATAR_COLORS = ["#3b3be3", "#0e9f6e", "#f59e0b", "#9333ea", "#2563eb", "#db2777", "#0891b2", "#65a30d"];

export function Avatar({ name, id, size = 40 }: { name: string; id: number; size?: number }) {
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("");
  return (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center rounded-full font-semibold text-white"
      style={{ width: size, height: size, fontSize: size * 0.36, background: AVATAR_COLORS[id % AVATAR_COLORS.length] }}
    >
      {initials}
    </span>
  );
}

export function Card({ title, action, children, className = "" }: {
  title?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-2xl border border-line bg-white p-5 ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="text-lg font-semibold">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

const STATUS_STYLES: Record<LeaveStatus, string> = {
  pending: "bg-bad-soft text-bad-ink",
  approved: "bg-ok-soft text-ok-ink",
  rejected: "border border-bad text-bad",
  cancelled: "border border-dashed border-line text-muted",
};

export function StatusBadge({ status }: { status: LeaveStatus }) {
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap ${STATUS_STYLES[status]}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}

const TYPE_DOTS: Record<LeaveType, string> = {
  annual: "bg-primary",
  sick: "bg-ok",
  unpaid: "bg-amber-500",
  maternity: "bg-fuchsia-500",
};

export function TypeBadge({ type }: { type: LeaveType }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-medium whitespace-nowrap text-ink">
      <span className={`size-2 rounded-full ${TYPE_DOTS[type]}`} />
      {LEAVE_TYPES[type].label}
    </span>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
