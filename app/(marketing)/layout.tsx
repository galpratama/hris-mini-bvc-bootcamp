import Link from "next/link";
import { Instrument_Serif } from "next/font/google";
import { Logo } from "@/components/icons";
import { MarketingSiteJsonLd } from "@/components/json-ld";
import { JS_FLAG_SCRIPT, RevealObserver } from "@/components/landing/reveal";

const serif = Instrument_Serif({ variable: "--font-instrument", weight: "400", style: "italic", subsets: ["latin"] });

const NAV = [
  { href: "/#fitur", label: "Fitur" },
  { href: "/harga", label: "Harga" },
  { href: "/#faq", label: "FAQ" },
];

export default function MarketingLayout({ children }: LayoutProps<"/">) {
  return (
    <div className={`${serif.variable} min-h-screen bg-white [--font-serif:var(--font-instrument),Georgia,serif]`}>
      <script dangerouslySetInnerHTML={{ __html: JS_FLAG_SCRIPT }} />
      <MarketingSiteJsonLd />

      <header className="sticky top-0 z-30 px-3 pt-3 sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-2xl border border-white/70 bg-white/75 py-2 pr-2 pl-3 shadow-[0_8px_30px_-12px_rgba(17,19,24,.18)] backdrop-blur-xl">
          <Link href="/" aria-label="HRIS Mini, beranda"><Logo /></Link>
          <nav aria-label="Menu utama" className="hidden items-center gap-1 rounded-full bg-page/80 p-1 text-sm md:flex">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="rounded-full px-4 py-1.5 text-ink/75 transition hover:bg-white hover:text-ink hover:shadow-sm">
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/login" className="btn-outline rounded-full">Masuk</Link>
            <Link href="/daftar" className="btn hidden rounded-full border-ink bg-ink text-white hover:bg-ink/85 sm:inline-flex">Coba gratis</Link>
            <details className="group relative md:hidden">
              <summary aria-label="Buka menu" className="btn-outline list-none rounded-full px-3 [&::-webkit-details-marker]:hidden">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M4 7h16M4 12h16M4 17h16" /></svg>
              </summary>
              <nav aria-label="Menu" className="absolute right-0 mt-2 grid w-48 gap-1 rounded-2xl border border-line bg-white p-2 shadow-xl">
                {NAV.map((n) => (
                  <Link key={n.href} href={n.href} className="rounded-xl px-3 py-2 hover:bg-page">{n.label}</Link>
                ))}
                <Link href="/daftar" className="btn-primary mt-1 rounded-xl">Coba gratis</Link>
              </nav>
            </details>
          </div>
        </div>
      </header>

      <main className="-mt-[4.5rem]">{children}</main>

      <footer className="border-t border-line bg-[#fbfaff]">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-[1.5fr_1fr_1fr] sm:px-6">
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

      <RevealObserver />
    </div>
  );
}
