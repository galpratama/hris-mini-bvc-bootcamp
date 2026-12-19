import Image, { type StaticImageData } from "next/image";
import { GRACE_DAYS, MIN_SEATS, TRIAL_DAYS } from "@/lib/billing";
import { SITE_URL } from "@/lib/site";

export function BrowserShot({ src, alt, priority = false }: { src: StaticImageData; alt: string; priority?: boolean }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-white/70 bg-white p-1.5 shadow-[0_40px_80px_-40px_rgba(59,59,227,.45)] ring-1 ring-line">
      <div className="flex items-center gap-1.5 px-3 py-2" aria-hidden>
        <span className="size-2.5 rounded-full bg-[#ff5f57]" />
        <span className="size-2.5 rounded-full bg-[#febc2e]" />
        <span className="size-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-3 rounded-md bg-page px-3 py-0.5 text-xs text-muted">{new URL(SITE_URL).host}</span>
      </div>
      <Image src={src} alt={alt} priority={priority} className="block h-auto w-full rounded-[1.1rem] border border-line" sizes="(min-width: 1024px) 1024px, 100vw" />
    </div>
  );
}

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span className="eyebrow">
      <span aria-hidden className="size-1.5 rounded-full bg-gradient-to-r from-primary to-violet" />
      {children}
    </span>
  );
}

export function Section({ id, children, className = "" }: { id?: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={`scroll-mt-24 px-4 outline-none py-20 sm:px-6 sm:py-28 ${className}`}>
      <div className="mx-auto max-w-6xl">{children}</div>
    </section>
  );
}

export function SectionTitle({
  title,
  lead,
  eyebrow,
  center = false,
}: {
  title: React.ReactNode;
  lead?: string;
  eyebrow?: string;
  center?: boolean;
}) {
  return (
    <div data-reveal className={`mb-12 max-w-2xl ${center ? "mx-auto text-center" : ""}`}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 className={`text-3xl font-semibold tracking-tight text-balance sm:text-5xl ${eyebrow ? "mt-4" : ""}`}>{title}</h2>
      {lead && <p className="mt-4 text-lg text-pretty text-muted">{lead}</p>}
    </div>
  );
}

export function Faq({ items }: { items: readonly { q: string; a: string }[] }) {
  return (
    <div className="faq divide-y divide-line rounded-3xl border border-line bg-white">
      {items.map((item) => (
        <details key={item.q} className="group">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 rounded-3xl px-6 py-5 font-semibold transition-colors outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset [&::-webkit-details-marker]:hidden">
            {item.q}
            <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-page text-lg text-muted transition-transform duration-300 group-open:rotate-45 group-open:bg-primary-soft group-open:text-primary">+</span>
          </summary>
          <p className="px-6 pb-5 text-muted">{item.a}</p>
        </details>
      ))}
    </div>
  );
}

export const BILLING_FAQ = [
  {
    id: "trial",
    q: `Apakah benar gratis ${TRIAL_DAYS} hari?`,
    a: `Ya. Semua fitur bisa dipakai selama ${TRIAL_DAYS} hari sejak perusahaan didaftarkan, tanpa kartu kredit. Setelah itu kamu memilih paket bulanan atau tahunan dari menu Tagihan.`,
  },
  {
    id: "billing",
    q: "Bagaimana tagihan dihitung?",
    a: `Jumlah karyawan aktif saat tagihan dibuat dikali harga per karyawan, minimal ${MIN_SEATS} karyawan. Karyawan yang dinonaktifkan tidak ditagih.`,
  },
  {
    id: "midterm",
    q: "Kalau menambah karyawan di tengah periode?",
    a: "Tidak ada tagihan tambahan di tengah periode. Karyawan baru mulai dihitung di tagihan berikutnya.",
  },
  {
    id: "payment",
    q: "Bisa bayar pakai apa?",
    a: "QRIS, transfer virtual account bank, e-wallet dan kartu, semuanya lewat halaman pembayaran Midtrans.",
  },
  {
    id: "late",
    q: "Kalau telat bayar?",
    a: `Ada masa tenggang ${GRACE_DAYS} hari dan aplikasi tetap bisa dipakai. Setelah itu akun dibatasi: data tetap bisa dilihat, tapi pengajuan cuti, approval dan penambahan karyawan dikunci sampai tagihan lunas. Data tidak pernah dihapus karena telat bayar.`,
  },
  {
    id: "cancel",
    q: "Bisa berhenti kapan saja?",
    a: "Bisa. Cukup tidak memperpanjang langganan. Tidak ada kontrak dan tidak ada biaya pembatalan.",
  },
];
