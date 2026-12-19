export function Blank({ children }: { children: React.ReactNode }) {
  return <mark className="rounded bg-amber-100 px-1 text-amber-900">[{children}]</mark>;
}

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <article className="mx-auto max-w-3xl px-4 pt-28 pb-14 sm:px-6">
      <p role="note" className="mb-8 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        <b>Draf untuk demo.</b> Bagian bertanda kuning wajib diisi, dan seluruh isi perlu ditinjau konsultan hukum sebelum dipakai untuk pelanggan sungguhan.
      </p>
      <h1 className="text-4xl font-bold tracking-tight">{title}</h1>
      <p className="mt-2 text-sm text-muted">Terakhir diperbarui {updated}</p>
      <div className="mt-8 grid gap-6 text-[16px] leading-relaxed [&_h2]:mt-4 [&_h2]:text-xl [&_h2]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_ul]:grid [&_ul]:gap-1">
        {children}
      </div>
    </article>
  );
}
