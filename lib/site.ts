import type { Metadata } from "next";
import { MAX_TEAM, MIN_SEATS } from "@/lib/billing";

export const TEAM_SIZE = `${MIN_SEATS}–${MAX_TEAM}`;

const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;

const rawUrl = process.env.APP_URL || (vercelUrl ? `https://${vercelUrl}` : "http://localhost:3000");

export const SITE_URL = (/^https?:\/\//.test(rawUrl) ? rawUrl : `https://${rawUrl}`).replace(/\/$/, "");
if (process.env.NODE_ENV === "production" && SITE_URL.includes("localhost")) {
  console.warn("[site] APP_URL belum di-set: canonical, sitemap dan JSON-LD akan memakai localhost.");
}

export const SITE_NAME = "HRIS Mini";
export const SITE_TAGLINE = "Aplikasi pengajuan cuti karyawan";
export const SITE_DESCRIPTION =
  `Aplikasi pengajuan cuti karyawan untuk tim ${TEAM_SIZE} orang. Karyawan mengajukan cuti dari HP, atasan menyetujui dalam satu klik, saldo cuti terhitung otomatis.`;

export const OG_IMAGE_ALT = `${SITE_NAME}: aplikasi pengajuan cuti karyawan. Approval satu klik, saldo cuti otomatis.`;

const OG_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: OG_IMAGE_ALT, type: "image/png" };

export const absoluteUrl = (path = "/") => `${SITE_URL}${path === "/" ? "" : path}`;

export function pageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
  noindex = false,
}: {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
  noindex?: boolean;
}): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} · ${SITE_NAME}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    ...(noindex && { robots: { index: false, follow: true } }),
    openGraph: {
      type: "website",
      locale: "id_ID",
      siteName: SITE_NAME,
      url: path,
      title: fullTitle,
      description,
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [OG_IMAGE] },
  };
}
