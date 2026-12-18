"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/actions";
import { Avatar } from "@/components/ui";
import { IconCalendarPlus, IconCheck, IconGrid, IconCard, IconHistory, IconLogout, IconUsers, Logo } from "@/components/icons";

const DEPT_COLORS = ["#3b3be3", "#0e9f6e", "#f59e0b", "#9333ea", "#2563eb"];

type Props = {
  user: { id: number; name: string; jobTitle: string };
  companyName: string;
  isAdmin: boolean;
  isManager: boolean;
  pendingCount: number;
  departments: { name: string; members: number }[];
};

export function Sidebar({ user, companyName, isAdmin, isManager, pendingCount, departments }: Props) {
  const pathname = usePathname();
  const links = [
    { href: "/dashboard", label: "Dashboard", icon: <IconGrid /> },
    { href: "/cuti/baru", label: "Ajukan Cuti", icon: <IconCalendarPlus /> },
    { href: "/cuti", label: "Riwayat Cuti", icon: <IconHistory /> },
    ...(isManager ? [{ href: "/approval", label: "Approval", icon: <IconCheck />, badge: pendingCount }] : []),
    ...(isAdmin
      ? [
          { href: "/karyawan", label: "Karyawan", icon: <IconUsers /> },
          { href: "/tagihan", label: "Tagihan", icon: <IconCard /> },
        ]
      : []),
  ];

  return (
    <aside className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-4 lg:sticky lg:top-6 lg:h-[calc(100vh-48px)] lg:w-72 lg:shrink-0 lg:overflow-y-auto">
      <div className="flex items-center justify-between lg:border-b lg:border-line lg:pb-4">
        <Logo />
        <form action={logout} className="lg:hidden">
          <button className="btn-outline" aria-label="Keluar"><IconLogout /></button>
        </form>
      </div>

      <p className="-mt-2 text-sm font-semibold lg:mt-0 lg:rounded-xl lg:bg-primary-soft lg:px-3 lg:py-2 lg:text-primary">{companyName}</p>

      <div className="hidden items-center gap-3 rounded-xl border border-line bg-page/60 p-3 lg:flex">
        <Avatar name={user.name} id={user.id} />
        <div className="min-w-0">
          <p className="truncate font-semibold">{user.name}</p>
          <p className="truncate text-sm text-muted">{user.jobTitle}</p>
        </div>
      </div>

      <nav aria-label="Menu utama">
        <p className="mb-2 hidden px-3 text-xs font-medium tracking-wide text-muted uppercase lg:block">Menu utama</p>
        <ul className="flex gap-1 overflow-x-auto lg:flex-col">
          {links.map((link) => {
            const active = link.href === "/karyawan" ? pathname.startsWith("/karyawan") : pathname === link.href;
            return (
              <li key={link.href} className="shrink-0">
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 text-[15px] transition ${
                    active
                      ? "border-primary-line bg-primary-soft font-semibold text-primary"
                      : "border-transparent text-ink/80 hover:bg-page"
                  }`}
                >
                  {link.icon}
                  {link.label}
                  {"badge" in link && link.badge ? (
                    <span className="ml-auto rounded-full bg-bad px-2 py-0.5 text-xs font-semibold text-white">{link.badge}</span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="hidden border-t border-line pt-4 lg:block">
        <p className="mb-2 px-3 text-xs font-medium tracking-wide text-muted uppercase">Departemen</p>
        <ul>
          {departments.map((dept, i) => (
            <li key={dept.name} className="flex items-center gap-3 px-3 py-2 text-[15px]">
              <span className="size-3 rounded" style={{ background: DEPT_COLORS[i % DEPT_COLORS.length] }} />
              {dept.name}
              <span className="ml-auto text-sm text-muted">{dept.members}</span>
            </li>
          ))}
        </ul>
      </div>

      <form action={logout} className="mt-auto hidden border-t border-line pt-4 lg:block">
        <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] text-ink/80 hover:bg-page">
          <IconLogout />
          Keluar
        </button>
      </form>
    </aside>
  );
}
