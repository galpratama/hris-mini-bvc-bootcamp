"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { TRY_FREE } from "@/components/pricing";

export function MobileMenu({ items }: { items: { href: string; label: string }[] }) {
  const pathname = usePathname();
  const ref = useRef<HTMLDetailsElement>(null);
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const close = () => {
      ref.current?.removeAttribute("open");
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      close();
      ref.current?.querySelector("summary")?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) close();
    };
    const onFocus = (e: FocusEvent) => {
      if (!ref.current?.contains(e.target as Node)) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("focusin", onFocus);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const close = () => {
    ref.current?.removeAttribute("open");
    setOpen(false);
  };
  const go = (href: string) => {
    close();
    const [path, hash] = href.split("#");
    if (!hash || (path || "/") !== pathname) return;
    const target = document.getElementById(hash);
    if (!target) return;
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  };

  return (
    <details key={pathname} ref={ref} onToggle={(e) => setOpen(e.currentTarget.open)} className="group relative md:hidden">
      <summary aria-label="Menu" className="btn-outline min-w-11 list-none justify-center rounded-full px-3 [&::-webkit-details-marker]:hidden">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M4 7h16M4 12h16M4 17h16" /></svg>
      </summary>
      <nav aria-label="Navigasi" className="absolute right-0 mt-2 grid w-52 gap-1 rounded-2xl border border-line bg-white p-2 shadow-xl">
        {items.map((n) => (
          <Link key={n.href} href={n.href} onClick={() => go(n.href)} className="flex min-h-11 items-center rounded-xl px-3 outline-none hover:bg-page focus-visible:ring-2 focus-visible:ring-primary">{n.label}</Link>
        ))}
        <Link href="/daftar" onClick={close} className="btn-primary mt-1 rounded-xl">{TRY_FREE}</Link>
      </nav>
    </details>
  );
}
