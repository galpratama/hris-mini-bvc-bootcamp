import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { Logo } from "@/components/icons";
import { LoginForm } from "./login-form";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Masuk",
    description: "Masuk ke HRIS Mini untuk mengajukan cuti, menyetujui pengajuan tim dan melihat saldo cuti.",
    path: "/login",
  }),
  robots: { index: false, follow: true },
};

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/dashboard");
  return (
    <main className="grid min-h-screen place-items-center p-4">
      <div className="w-full max-w-sm rounded-2xl border border-line bg-white p-6 sm:p-8">
        <Logo />
        <h1 className="mt-8 text-2xl font-bold tracking-tight">Masuk</h1>
        <p className="mt-1 mb-6 text-muted">Pakai akun yang diberikan admin perusahaanmu.</p>
        <LoginForm />
        <p className="mt-6 text-center text-sm text-muted">
          Perusahaanmu belum terdaftar?{" "}
          <Link href="/daftar" className="font-semibold text-primary hover:underline">Daftarkan perusahaan</Link>
        </p>
      </div>
    </main>
  );
}
