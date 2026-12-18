"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function MobileMenu({ items }: { items: { href: string; label: string }[] }) {
  const pathname = usePathname();
  const close = (e: React.MouseEvent<HTMLElement>) => e.currentTarget.closest("details")?.removeAttribute("open");
  return (
    <details key={pathname} className="group relative md:hidden">
      <summary aria-label="Buka menu" className="btn-outline list-none rounded-full px-3 [&::-webkit-details-marker]:hidden">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M4 7h16M4 12h16M4 17h16" /></svg>
      </summary>
      <nav aria-label="Menu" className="absolute right-0 mt-2 grid w-48 gap-1 rounded-2xl border border-line bg-white p-2 shadow-xl">
        {items.map((n) => (
          <Link key={n.href} href={n.href} onClick={close} className="rounded-xl px-3 py-2 hover:bg-page">{n.label}</Link>
        ))}
        <Link href="/daftar" onClick={close} className="btn-primary mt-1 rounded-xl">Coba gratis</Link>
      </nav>
    </details>
  );
}
