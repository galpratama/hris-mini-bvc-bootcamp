import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { countSubordinates, getAnnualUsage, getTeamRequests } from "@/lib/data";
import { formatRange } from "@/lib/leave";
import { Avatar, Card, PageHeader, StatusBadge, TypeBadge } from "@/components/ui";
import { ReviewCard } from "./review-card";

export default async function ApprovalPage() {
  const user = await requireUser();
  if ((await countSubordinates(user.id)) === 0) redirect("/dashboard");

  const all = await getTeamRequests(user.id);
  const pending = all.filter((r) => r.request.status === "pending");
  const decided = all.filter((r) => r.request.status === "approved" || r.request.status === "rejected").slice(0, 10);
  const remaining = await Promise.all(
    pending.map(async ({ request }) =>
      request.type === "annual"
        ? (await getAnnualUsage(request.userId, Number(request.startDate.slice(0, 4)))).remaining
        : null,
    ),
  );

  return (
    <>
      <PageHeader title="Approval cuti" subtitle="Pengajuan dari bawahan langsungmu." />

      {pending.length === 0 ? (
        <Card><p className="py-8 text-center text-muted">Tidak ada pengajuan yang menunggu.</p></Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {pending.map(({ request, employee }, i) => (
            <ReviewCard
              key={request.id}
              request={request}
              employee={{ id: employee.id, name: employee.name, jobTitle: employee.jobTitle }}
              remaining={remaining[i]}
            />
          ))}
        </div>
      )}

      <Card title="Baru diputuskan" className="mt-6">
        {decided.length === 0 ? (
          <p className="py-6 text-center text-muted">Belum ada keputusan.</p>
        ) : (
          <ul className="divide-y divide-line">
            {decided.map(({ request, employee }) => (
              <li key={request.id} className="flex flex-wrap items-center gap-3 py-3">
                <Avatar name={employee.name} id={employee.id} size={36} />
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{employee.name}</p>
                  <p className="text-sm text-muted">{formatRange(request.startDate, request.endDate)} • {request.days} hari</p>
                </div>
                <TypeBadge type={request.type} />
                <StatusBadge status={request.status} />
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
