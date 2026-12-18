import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

// Bump when marketing copy or legal pages change.
const MARKETING_UPDATED = new Date("2026-12-18");

export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number, changeFrequency: "monthly" | "yearly") => ({
    url: absoluteUrl(path),
    lastModified: MARKETING_UPDATED,
    changeFrequency,
    priority,
  });
  return [
    page("/", 1, "monthly"),
    page("/harga", 0.9, "monthly"),
    page("/daftar", 0.8, "yearly"),
    page("/privasi", 0.3, "yearly"),
    page("/syarat", 0.3, "yearly"),
  ];
}
