import EquipmentDetailsPanel from "@/components/dashboard/EquipmentDetailsPanel";
import RoleGuard from "@/components/dashboard/RoleGuard";

export const metadata = {
  title: "Equipment details",
};

export default async function DashboardEquipmentDetailsPage({ params }) {
  const { id } = await params;

  return (
    <RoleGuard roles={["owner", "admin"]}>
      <EquipmentDetailsPanel equipmentId={id} />
    </RoleGuard>
  );
}
