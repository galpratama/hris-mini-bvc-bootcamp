import { ImageResponse } from "next/og";
import { MIN_SEATS, PLANS, TRIAL_DAYS, formatRupiah } from "@/lib/billing";
import { OG_IMAGE_ALT, SITE_NAME } from "@/lib/site";

export const alt = OG_IMAGE_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const PRIMARY = "#3b3be3";
const SOFT = "#ecebfd";
const INK = "#111318";

export default function OpengraphImage() {
  const chips = [`Gratis ${TRIAL_DAYS} hari`, `Mulai ${formatRupiah(PLANS.yearly.pricePerSeatMonth)}/karyawan/bulan`, `Tim ${MIN_SEATS}-200 orang`];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          color: INK,
          backgroundColor: SOFT,
          backgroundImage: `radial-gradient(circle at 88% 12%, #f9d3ec 0%, rgba(249,211,236,0) 45%), radial-gradient(circle at 10% 95%, #d6d4fb 0%, rgba(214,212,251,0) 50%), linear-gradient(135deg, #ffffff 0%, ${SOFT} 55%, #f6e6fb 100%)`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 18,
              backgroundColor: PRIMARY,
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 34,
              fontWeight: 700,
            }}
          >
            H
          </div>
          <div style={{ fontSize: 36, fontWeight: 700 }}>{SITE_NAME}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 72, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2, maxWidth: 980 }}>
            Cuti karyawan beres dalam satu klik.
          </div>
          <div style={{ marginTop: 24, fontSize: 32, color: "#4b4f5c", maxWidth: 960 }}>
            Pengajuan dari HP, approval atasan, saldo cuti terhitung otomatis.
          </div>
        </div>

        <div style={{ display: "flex", gap: 16 }}>
          {chips.map((chip, i) => (
            <div
              key={chip}
              style={{
                display: "flex",
                padding: "14px 26px",
                borderRadius: 999,
                fontSize: 26,
                fontWeight: 600,
                backgroundColor: i === 0 ? PRIMARY : "#ffffff",
                color: i === 0 ? "#ffffff" : PRIMARY,
                border: `2px solid ${i === 0 ? PRIMARY : "#c9c8f6"}`,
              }}
            >
              {chip}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
