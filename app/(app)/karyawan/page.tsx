import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { listEmployees } from "@/lib/data";
import { Avatar, Card, PageHeader } from "@/components/ui";

const COLS = "sm:grid sm:grid-cols-[1.6fr_1.2fr_1fr_0.7fr_0.7fr] sm:items-center sm:gap-4";

export default async function EmployeesPage({ searchParams }: PageProps<"/karyawan">) {
  const admin = await requireAdmin();
  const showInactive = (await searchParams).nonaktif === "1";
  const rows = await listEmployees(admin.companyId, showInactive);

  return (
    <>
      <PageHeader
        title="Karyawan"
        subtitle={`Semua karyawan ${admin.companyName}.`}
        action={
          <div className="flex flex-wrap gap-2">
            <Link href={showInactive ? "/karyawan" : "/karyawan?nonaktif=1"} className="btn-outline">
              {showInactive ? "Sembunyikan nonaktif" : "Tampilkan nonaktif"}
            </Link>
            <Link href="/karyawan/baru" className="btn-primary">Tambah karyawan</Link>
          </div>
        }
      />
      <Card>
        <div className={`hidden rounded-xl bg-page px-4 py-3 text-sm text-muted ${COLS}`}>
          <span>Nama</span>
          <span>Jabatan</span>
          <span>Atasan</span>
          <span>Peran</span>
          <span>Status</span>
        </div>
        <ul className="divide-y divide-line">
          {rows.map(({ user, managerName }) => (
            <li key={user.id}>
              <Link
                href={`/karyawan/${user.id}`}
                className={`flex flex-col gap-2 rounded-xl px-1 py-4 hover:bg-page sm:px-4 ${COLS} ${user.active ? "" : "text-muted"}`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <Avatar name={user.name} id={user.id} size={36} />
                  <span className="min-w-0">
                    <b className="block truncate">{user.name}</b>
                    <span className="block truncate text-sm text-muted">{user.email}</span>
                  </span>
                </span>
                <span className="text-sm">{user.jobTitle}<span className="block text-muted">{user.department}</span></span>
                <span className="text-sm">{managerName ?? <span className="text-muted">Tanpa atasan</span>}</span>
                <span>
                  {user.role === "admin" ? (
                    <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-medium text-primary">Admin</span>
                  ) : (
                    <span className="text-sm">Karyawan</span>
                  )}
                </span>
                <span>
                  {user.active ? (
                    <span className="rounded-full bg-ok-soft px-3 py-1 text-xs font-medium text-ok-ink">Aktif</span>
                  ) : (
                    <span className="rounded-full border border-dashed border-line px-3 py-1 text-xs text-muted">Nonaktif</span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
