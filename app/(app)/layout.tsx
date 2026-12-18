import { requireUser } from "@/lib/auth";
import { countPendingForManager, countSubordinates, getDepartments } from "@/lib/data";
import { Sidebar } from "./sidebar";
import { BillingBanner } from "@/components/billing-status";
import type { Metadata } from "next";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const user = await requireUser();
  const [subordinates, pending, departments] = await Promise.all([
    countSubordinates(user.id),
    countPendingForManager(user.id),
    getDepartments(user.companyId),
  ]);

  return (
    <div className="mx-auto flex max-w-[1440px] flex-col gap-4 p-3 sm:p-4 lg:flex-row lg:gap-6 lg:p-6">
      <Sidebar
        user={{ id: user.id, name: user.name, jobTitle: user.jobTitle }}
        companyName={user.companyName}
        isAdmin={user.role === "admin"}
        isManager={subordinates > 0}
        pendingCount={pending}
        departments={departments}
      />
      <main className="min-w-0 flex-1">
        <BillingBanner company={user.company} isAdmin={user.role === "admin"} />
        {children}
      </main>
    </div>
  );
}
