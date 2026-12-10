import EquipmentTable from "@/components/dashboard/EquipmentTable";
import RoleGuard from "@/components/dashboard/RoleGuard";

export const metadata = {
  title: "Equipment",
};

export default function DashboardEquipmentPage() {
  return (
    <RoleGuard roles={["owner", "admin"]}>
      <EquipmentTable />
    </RoleGuard>
  );
}
