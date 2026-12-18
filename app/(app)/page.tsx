import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { countActiveEmployees, countPendingForManager, getAnnualUsage, getLeavesInRange, getMyRequests } from "@/lib/data";
import { ANNUAL_QUOTA, LEAVE_TYPES, formatDate, formatRange } from "@/lib/leave";
import { Avatar, Card, PageHeader } from "@/components/ui";
import { RequestTable } from "@/components/request-table";

export default async function DashboardPage() {
  const user = await requireUser();
  const now = new Date();
  const year = now.getFullYear();
  const monthStart = formatDate(new Date(year, now.getMonth(), 1));
  const monthEnd = formatDate(new Date(year, now.getMonth() + 1, 0));

  const [usage, recent, onLeave, pendingForMe, teamSize] = await Promise.all([
    getAnnualUsage(user.id, year),
    getMyRequests(user.id, 5),
    getLeavesInRange(user.companyId, monthStart, monthEnd),
    countPendingForManager(user.id),
    user.role === "admin" ? countActiveEmployees(user.companyId) : 0,
  ]);

  const pct = (n: number) => `${(n / ANNUAL_QUOTA) * 100}%`;
  const monthName = now.toLocaleDateString("id-ID", { month: "long" });

  return (
    <>
      <PageHeader
        title={`Halo, ${user.name.split(" ")[0]}`}
        subtitle={now.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        action={<Link href="/cuti/baru" className="btn-primary">Ajukan Cuti</Link>}
      />

      {teamSize === 1 && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-primary-line bg-primary-soft px-5 py-4">
          <div>
            <p className="font-semibold">Tambahkan karyawan pertamamu</p>
            <p className="text-sm text-muted">Karyawan bisa mengajukan cuti setelah kamu buatkan akunnya.</p>
          </div>
          <Link href="/karyawan/baru" className="btn-primary">Tambah karyawan</Link>
        </div>
      )}

      {pendingForMe > 0 && (
        <Link
          href="/approval"
          className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary-line bg-primary-soft px-5 py-4 text-primary"
        >
          <span><b>{pendingForMe} pengajuan</b> dari timmu menunggu keputusan.</span>
          <span className="font-semibold">Buka approval →</span>
        </Link>
      )}

      <div className="grid gap-4 lg:grid-cols-5">
        <Card title={`Saldo cuti tahunan ${year}`} className="lg:col-span-2">
          <p className="text-5xl font-bold tracking-tight">
            {usage.remaining}
            <span className="ml-1 text-2xl font-semibold text-muted">hari</span>
          </p>
          <p className="mt-1 text-sm text-muted">tersisa dari {ANNUAL_QUOTA} hari, reset 1 Januari</p>
          <div className="mt-5 flex h-3 overflow-hidden rounded-full bg-page" aria-hidden>
            <div className="bg-primary" style={{ width: pct(usage.used) }} />
            <div className="bg-[#f2b8b8]" style={{ width: pct(usage.pending) }} />
          </div>
          <ul className="mt-4 grid grid-cols-3 gap-2 text-sm">
            <li><span className="mr-1.5 inline-block size-2.5 rounded-sm bg-primary" />Terpakai <b className="block text-lg">{usage.used}</b></li>
            <li><span className="mr-1.5 inline-block size-2.5 rounded-sm bg-[#f2b8b8]" />Menunggu <b className="block text-lg">{usage.pending}</b></li>
            <li><span className="mr-1.5 inline-block size-2.5 rounded-sm bg-page ring-1 ring-line" />Bisa diajukan <b className="block text-lg">{usage.available}</b></li>
          </ul>
        </Card>

        <Card title={`Siapa cuti bulan ${monthName}?`} className="lg:col-span-3">
          {onLeave.length === 0 ? (
            <p className="py-6 text-center text-muted">Belum ada yang cuti bulan ini.</p>
          ) : (
            <ul className="divide-y divide-line">
              {onLeave.map(({ request, employee }) => (
                <li key={request.id} className="flex items-center gap-3 py-3">
                  <Avatar name={employee.name} id={employee.id} size={44} />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{employee.name}</p>
                    <p className="text-sm text-muted">
                      {employee.jobTitle} • {employee.id === user.id ? LEAVE_TYPES[request.type].label : "Cuti"}
                    </p>
                  </div>
                  <p className="text-right text-sm whitespace-nowrap">{formatRange(request.startDate, request.endDate)}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card
          title="Pengajuan terakhir"
          className="lg:col-span-5"
          action={<Link href="/cuti" className="btn-outline">Lihat semua</Link>}
        >
          <RequestTable requests={recent} />
        </Card>
      </div>
    </>
  );
}
