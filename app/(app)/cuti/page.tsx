import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getMyRequests } from "@/lib/data";
import { Card, PageHeader } from "@/components/ui";
import { RequestTable } from "@/components/request-table";

export default async function HistoryPage() {
  const user = await requireUser();
  const requests = await getMyRequests(user.id);
  return (
    <>
      <PageHeader
        title="Riwayat cuti"
        subtitle="Pengajuan yang masih menunggu bisa dibatalkan."
        action={<Link href="/cuti/baru" className="btn-primary">Ajukan Cuti</Link>}
      />
      <Card>
        <RequestTable requests={requests} withActions />
      </Card>
    </>
  );
}
