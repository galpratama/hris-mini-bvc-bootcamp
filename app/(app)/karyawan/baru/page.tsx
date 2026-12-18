import { requireAdmin } from "@/lib/auth";
import { getDepartments, listManagerOptions } from "@/lib/data";
import { PageHeader } from "@/components/ui";
import { EmployeeForm } from "../forms";

export default async function NewEmployeePage() {
  const admin = await requireAdmin();
  const [managers, departments] = await Promise.all([listManagerOptions(admin.companyId), getDepartments(admin.companyId)]);
  return (
    <>
      <PageHeader title="Tambah karyawan" subtitle={`Akun baru untuk ${admin.companyName}.`} />
      <EmployeeForm managers={managers} departments={departments.map((d) => d.name)} />
    </>
  );
}
