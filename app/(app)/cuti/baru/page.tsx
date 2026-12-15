import { requireUser } from "@/lib/auth";
import { getAnnualUsage } from "@/lib/data";
import { PageHeader } from "@/components/ui";
import { LeaveForm } from "./leave-form";

export default async function NewLeavePage() {
  const user = await requireUser();
  const usage = await getAnnualUsage(user.id, new Date().getFullYear());
  return (
    <>
      <PageHeader
        title="Ajukan cuti"
        subtitle={user.managerId ? "Pengajuan akan dikirim ke atasan langsungmu." : "Kamu tidak punya atasan, pengajuan langsung disetujui."}
      />
      <LeaveForm annualAvailable={usage.available} />
    </>
  );
}
