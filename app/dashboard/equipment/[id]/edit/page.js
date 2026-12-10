import EditEquipment from "@/components/dashboard/EditEquipment";
import RoleGuard from "@/components/dashboard/RoleGuard";

export const metadata = {
  title: "Update equipment",
};

export default async function EditEquipmentPage({ params }) {
  const { id } = await params;

  return (
    <RoleGuard roles={["owner", "admin"]}>
      <EditEquipment equipmentId={id} />
    </RoleGuard>
  );
}
