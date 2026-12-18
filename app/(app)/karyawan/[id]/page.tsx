import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getDepartments, getEmployee, listManagerOptions } from "@/lib/data";
import { PageHeader } from "@/components/ui";
import { EmployeeForm, ResetPasswordForm, StatusForm } from "../forms";

export default async function EditEmployeePage({ params }: PageProps<"/karyawan/[id]">) {
  const admin = await requireAdmin();
  const id = Number((await params).id);
  const employee = Number.isInteger(id) ? await getEmployee(admin.companyId, id) : null;
  if (!employee) notFound();

  const [managers, departments] = await Promise.all([listManagerOptions(admin.companyId), getDepartments(admin.companyId)]);
  const isSelf = employee.id === admin.id;

  return (
    <>
      <PageHeader title={employee.name} subtitle={employee.active ? employee.email : `${employee.email} · nonaktif`} />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <EmployeeForm
          employee={employee}
          managers={managers.filter((m) => m.id !== employee.id)}
          departments={departments.map((d) => d.name)}
        />
        <div className="grid gap-4">
          <ResetPasswordForm id={employee.id} name={employee.name} isSelf={isSelf} />
          <StatusForm id={employee.id} name={employee.name} active={employee.active} isSelf={isSelf} />
        </div>
      </div>
    </>
  );
}
