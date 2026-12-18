import Image, { type StaticImageData } from "next/image";

export function BrowserShot({ src, alt, priority = false }: { src: StaticImageData; alt: string; priority?: boolean }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_30px_60px_-30px_rgba(17,19,24,.35)]">
      <div className="flex items-center gap-1.5 border-b border-line bg-page px-4 py-2.5" aria-hidden>
        <span className="size-2.5 rounded-full bg-[#ff5f57]" />
        <span className="size-2.5 rounded-full bg-[#febc2e]" />
        <span className="size-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-3 rounded-md border border-line bg-white px-3 py-0.5 text-xs text-muted">hris-mini.app</span>
      </div>
      <Image src={src} alt={alt} priority={priority} className="block h-auto w-full" sizes="(min-width: 1024px) 640px, 100vw" />
    </div>
  );
}

export function Section({ id, children, className = "" }: { id?: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={`scroll-mt-20 px-4 py-16 sm:px-6 sm:py-20 ${className}`}>
      <div className="mx-auto max-w-6xl">{children}</div>
    </section>
  );
}

export function SectionTitle({ title, lead }: { title: string; lead?: string }) {
  return (
    <div className="mb-10 max-w-2xl">
      <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
      {lead && <p className="mt-3 text-lg text-muted">{lead}</p>}
    </div>
  );
}

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-line rounded-2xl border border-line bg-white">
      {items.map((item) => (
        <details key={item.q} className="group px-5 py-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
            {item.q}
            <span aria-hidden className="text-xl text-muted transition group-open:rotate-45">+</span>
          </summary>
          <p className="mt-2 text-muted">{item.a}</p>
        </details>
      ))}
    </div>
  );
}

export const BILLING_FAQ = [
  {
    q: "Apakah benar gratis 14 hari?",
    a: "Ya. Semua fitur bisa dipakai selama 14 hari sejak perusahaan didaftarkan, tanpa kartu kredit. Setelah itu kamu memilih paket bulanan atau tahunan dari menu Tagihan.",
  },
  {
    q: "Bagaimana tagihan dihitung?",
    a: "Jumlah karyawan aktif saat tagihan dibuat dikali harga per karyawan, minimal 5 karyawan. Karyawan yang dinonaktifkan tidak ditagih.",
  },
  {
    q: "Kalau menambah karyawan di tengah periode?",
    a: "Tidak ada tagihan tambahan di tengah periode. Karyawan baru baru dihitung di tagihan berikutnya.",
  },
  {
    q: "Bisa bayar pakai apa?",
    a: "QRIS, transfer virtual account bank, e-wallet dan kartu, semuanya lewat halaman pembayaran Midtrans.",
  },
  {
    q: "Kalau telat bayar?",
    a: "Ada masa tenggang 7 hari dan aplikasi tetap bisa dipakai. Setelah itu akun dibatasi: data tetap bisa dilihat, tapi pengajuan cuti baru dikunci sampai tagihan lunas. Data tidak pernah dihapus karena telat bayar.",
  },
  {
    q: "Bisa berhenti kapan saja?",
    a: "Bisa. Cukup tidak memperpanjang langganan. Tidak ada kontrak dan tidak ada biaya pembatalan.",
  },
];
