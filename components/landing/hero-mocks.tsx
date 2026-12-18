import type { CSSProperties } from "react";

const style = (vars: Record<string, string>) => vars as CSSProperties;

/** A product-like preview built from HTML/SVG, so it stays sharp and can animate. Purely decorative. */
export function HeroMocks() {
  return (
    <div aria-hidden className="relative mx-auto mt-14 max-w-5xl [perspective:1600px] sm:mt-16">
      <div className="pointer-events-none absolute inset-x-10 -top-10 bottom-0 rounded-full bg-gradient-to-b from-violet/25 via-pink/20 to-transparent blur-3xl" />

      <div className="relative grid items-end gap-4 [perspective:1400px] sm:grid-cols-[1.1fr_1fr_1.1fr] sm:gap-0">
        {/* Left: requests trend */}
        <div
          className="hero-card glass-card relative z-0 hidden p-5 sm:block sm:-mr-6"
          style={style({ "--d": "450ms", "--tilt": "rotateY(16deg) rotateX(6deg)" })}
        >
          <p className="font-semibold">Pengajuan cuti</p>
          <p className="text-xs text-muted">Jan–Jul · semua tim</p>
          <svg viewBox="0 0 260 120" className="mt-4 w-full">
            {[20, 50, 80, 110].map((y) => (
              <line key={y} x1="0" x2="260" y1={y} y2={y} stroke="#e7e8ec" strokeDasharray="3 4" />
            ))}
            <path
              pathLength={1}
              className="draw-line"
              style={style({ "--d": "1100ms" })}
              d="M0 90 C 25 70, 40 60, 60 72 S 100 95, 120 70 S 160 30, 180 52 S 220 80, 260 40"
              fill="none"
              stroke="url(#g1)"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              pathLength={1}
              className="draw-line"
              style={style({ "--d": "1300ms" })}
              d="M0 100 C 30 95, 45 80, 70 88 S 110 70, 130 82 S 170 65, 190 72 S 230 60, 260 66"
              fill="none"
              stroke="#c9c8f6"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <defs>
              <linearGradient id="g1" x1="0" x2="1">
                <stop offset="0" stopColor="#3b3be3" />
                <stop offset="1" stopColor="#c060d8" />
              </linearGradient>
            </defs>
          </svg>
          <div className="mt-2 flex justify-between text-[10px] text-muted">
            {["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul"].map((m) => <span key={m}>{m}</span>)}
          </div>
        </div>

        {/* Center: balance ring, the number every employee cares about */}
        <div
          className="hero-card glass-card relative z-10 p-6 sm:-mb-6"
          style={style({ "--d": "300ms", "--tilt": "none" })}
        >
          <div className="flex items-center justify-between">
            <p className="font-semibold">Saldo cuti tahunan</p>
            <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-medium text-primary">2026</span>
          </div>
          <div className="relative mx-auto mt-4 size-40">
            <svg viewBox="0 0 36 36" className="size-full -rotate-90">
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="#ecebfd" strokeWidth="3.2" />
              <circle
                cx="18" cy="18" r="15.9" fill="none" stroke="url(#g2)" strokeWidth="3.2" strokeLinecap="round"
                pathLength={100} className="ring" style={style({ "--len": "75", "--d": "900ms" })}
              />
              <defs>
                <linearGradient id="g2" x1="0" x2="1" y1="0" y2="1">
                  <stop offset="0" stopColor="#7b5cff" />
                  <stop offset="1" stopColor="#3b3be3" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 grid place-content-center text-center">
              <span className="text-4xl font-bold tracking-tight">9</span>
              <span className="text-xs text-muted">dari 12 hari</span>
            </div>
          </div>
          <ul className="mt-5 grid gap-2 text-sm">
            {[
              ["bg-primary", "Tersisa", "9 hari"],
              ["bg-violet/40", "Terpakai", "3 hari"],
            ].map(([dot, label, val]) => (
              <li key={label} className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-muted"><span className={`size-2 rounded-full ${dot}`} />{label}</span>
                <span className="font-medium">{val}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right: request status breakdown */}
        <div
          className="hero-card glass-card relative z-0 hidden p-5 sm:block sm:-ml-6"
          style={style({ "--d": "600ms", "--tilt": "rotateY(-16deg) rotateX(6deg)" })}
        >
          <p className="font-semibold">Status pengajuan</p>
          <p className="text-xs text-muted">Bulan ini</p>
          <div className="mt-4 flex items-center gap-4">
            <svg viewBox="0 0 36 36" className="rise size-24 shrink-0 -rotate-90" style={style({ "--d": "1200ms" })}>
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="#f4f5f7" strokeWidth="4" />
              {[
                { len: "62", off: "0", color: "#3b3be3" },
                { len: "24", off: "-62", color: "#f6a8d8" },
                { len: "14", off: "-86", color: "#c9c8f6" },
              ].map((s) => (
                <circle
                  key={s.color} cx="18" cy="18" r="15.9" fill="none" stroke={s.color} strokeWidth="4"
                  pathLength={100}
                  strokeDasharray={`${s.len} 100`}
                  strokeDashoffset={s.off}
                />
              ))}
            </svg>
            <ul className="grid gap-1.5 text-xs">
              {[
                ["bg-primary", "Disetujui", "18"],
                ["bg-pink", "Menunggu", "7"],
                ["bg-primary-line", "Ditolak", "4"],
              ].map(([dot, label, n]) => (
                <li key={label} className="flex items-center gap-2">
                  <span className={`size-2 rounded-full ${dot}`} />
                  <span className="text-muted">{label}</span>
                  <b className="ml-auto pl-3">{n}</b>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-4 flex -space-x-2">
            {["from-violet to-primary", "from-pink to-violet", "from-primary-line to-violet", "from-pink to-primary"].map((g, i) => (
              <span key={i} className={`size-7 rounded-full border-2 border-white bg-gradient-to-br ${g}`} />
            ))}
            <span className="grid size-7 place-items-center rounded-full border-2 border-white bg-page text-[10px] font-semibold text-muted">+21</span>
          </div>
        </div>
      </div>
    </div>
  );
}
