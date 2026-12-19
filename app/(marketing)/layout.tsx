import Link from "next/link";
import { Instrument_Serif } from "next/font/google";
import { Logo } from "@/components/icons";
import { TRY_FREE } from "@/components/pricing";
import { TEAM_SIZE } from "@/lib/site";
import { MarketingSiteJsonLd } from "@/components/json-ld";
import { RevealObserver } from "@/components/landing/reveal";
import { MobileMenu } from "@/components/landing/mobile-menu";

const serif = Instrument_Serif({ variable: "--font-instrument", weight: "400", style: "italic", subsets: ["latin"] });

const NAV = [
  { href: "/#fitur", label: "Fitur" },
  { href: "/harga", label: "Harga" },
  { href: "/#faq", label: "FAQ" },
];

export default function MarketingLayout({ children }: LayoutProps<"/">) {
  return (
    <div className={`${serif.variable} min-h-screen bg-white [--font-serif:var(--font-instrument),Georgia,serif]`}>
      <MarketingSiteJsonLd />

      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-ink focus:px-4 focus:py-2.5 focus:text-white">Langsung ke konten</a>

      <header className="sticky top-0 z-30 px-3 pt-3 sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-2xl border border-white/70 bg-white/75 py-2 pr-2 pl-3 shadow-[0_8px_30px_-12px_rgba(17,19,24,.18)] backdrop-blur-xl">
          <Link href="/" aria-label="HRIS Mini, beranda" className="inline-flex min-h-11 items-center max-[359px]:[&>span>span:last-child]:hidden"><Logo /></Link>
          <nav aria-label="Navigasi" className="hidden items-center gap-1 rounded-full bg-page/80 p-1 text-sm md:flex">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="inline-flex min-h-11 items-center rounded-full px-4 text-ink/75 transition outline-none hover:bg-white hover:text-ink hover:shadow-sm focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/login" className="btn rounded-full border-transparent text-ink hover:bg-page">Masuk</Link>
            <Link href="/daftar" className="btn-outline hidden rounded-full sm:inline-flex">{TRY_FREE}</Link>
            <MobileMenu items={NAV} />
          </div>
        </div>
      </header>

      <main id="main" className="-mt-[4.625rem] md:-mt-[5.125rem]">{children}</main>

      <footer className="border-t border-line bg-[#fbfaff]">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-[1.5fr_1fr_1fr] sm:px-6">
          <div>
            <Logo />
            <p className="mt-3 max-w-sm text-sm text-muted">Aplikasi pengajuan cuti karyawan untuk tim {TEAM_SIZE} orang. Pengajuan, approval dan saldo cuti dalam satu tempat.</p>
          </div>
          <nav aria-label="Produk">
            <p className="mb-2 text-sm font-semibold">Produk</p>
            <ul className="grid gap-0 text-sm text-muted lg:gap-1.5">
              <li><Link href="/#fitur" className="inline-flex min-h-11 items-center hover:text-primary lg:min-h-0">Fitur</Link></li>
              <li><Link href="/harga" className="inline-flex min-h-11 items-center hover:text-primary lg:min-h-0">Harga</Link></li>
              <li><Link href="/daftar" className="inline-flex min-h-11 items-center hover:text-primary lg:min-h-0">{TRY_FREE}</Link></li>
              <li><Link href="/login" className="inline-flex min-h-11 items-center hover:text-primary lg:min-h-0">Masuk</Link></li>
            </ul>
          </nav>
          <nav aria-label="Legal">
            <p className="mb-2 text-sm font-semibold">Legal</p>
            <ul className="grid gap-0 text-sm text-muted lg:gap-1.5">
              <li><Link href="/syarat" className="inline-flex min-h-11 items-center hover:text-primary lg:min-h-0">Syarat & ketentuan</Link></li>
              <li><Link href="/privasi" className="inline-flex min-h-11 items-center hover:text-primary lg:min-h-0">Kebijakan privasi</Link></li>
            </ul>
          </nav>
        </div>
        <p className="border-t border-line px-4 py-4 text-center text-xs text-muted">© HRIS Mini · Pembayaran diproses oleh Midtrans</p>
      </footer>

      <RevealObserver />
    </div>
  );
}
