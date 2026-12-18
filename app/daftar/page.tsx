import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { Logo } from "@/components/icons";
import { SignupForm } from "./signup-form";

export default async function SignupPage() {
  if (await getCurrentUser()) redirect("/dashboard");
  return (
    <main className="grid min-h-screen place-items-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-line bg-white p-6 sm:p-8">
        <Logo />
        <h1 className="mt-8 text-2xl font-bold tracking-tight">Daftarkan perusahaan</h1>
        <p className="mt-1 mb-6 text-muted">Kamu jadi admin pertama dan bisa langsung menambahkan karyawan.</p>
        <SignupForm />
        <p className="mt-6 text-center text-sm text-muted">
          Sudah punya akun?{" "}
          <Link href="/login" className="font-semibold text-primary hover:underline">Masuk</Link>
        </p>
      </div>
    </main>
  );
}
