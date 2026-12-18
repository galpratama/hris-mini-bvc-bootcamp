import Link from "next/link";
import { Logo } from "@/components/icons";

const NAV = [
  { href: "/#fitur", label: "Fitur" },
  { href: "/harga", label: "Harga" },
  { href: "/#faq", label: "FAQ" },
];

export default function MarketingLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-20 border-b border-line bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link href="/" aria-label="HRIS Mini, beranda"><Logo /></Link>
          <nav aria-label="Menu" className="hidden items-center gap-6 text-[15px] md:flex">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="text-ink/80 hover:text-primary">{n.label}</Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/login" className="btn-outline">Masuk</Link>
            <Link href="/daftar" className="btn-primary hidden sm:inline-flex">Coba gratis</Link>
          </div>
        </div>
      </header>

      <main>{children}</main>

      <footer className="border-t border-line bg-page">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-[1.5fr_1fr_1fr] sm:px-6">
          <div>
            <Logo />
            <p className="mt-3 max-w-sm text-sm text-muted">Aplikasi pengajuan cuti karyawan untuk tim 5–200 orang. Pengajuan, approval dan saldo cuti dalam satu tempat.</p>
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold">Produk</p>
            <ul className="grid gap-1.5 text-sm text-muted">
              <li><Link href="/#fitur" className="hover:text-primary">Fitur</Link></li>
              <li><Link href="/harga" className="hover:text-primary">Harga</Link></li>
              <li><Link href="/daftar" className="hover:text-primary">Daftar gratis</Link></li>
              <li><Link href="/login" className="hover:text-primary">Masuk</Link></li>
            </ul>
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold">Legal</p>
            <ul className="grid gap-1.5 text-sm text-muted">
              <li><Link href="/syarat" className="hover:text-primary">Syarat & ketentuan</Link></li>
              <li><Link href="/privasi" className="hover:text-primary">Kebijakan privasi</Link></li>
            </ul>
          </div>
        </div>
        <p className="border-t border-line px-4 py-4 text-center text-xs text-muted">© 2026 HRIS Mini · Pembayaran diproses oleh Midtrans</p>
      </footer>
    </div>
  );
}
