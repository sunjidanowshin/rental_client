import EquipmentForm from "@/components/dashboard/EquipmentForm";
import RoleGuard from "@/components/dashboard/RoleGuard";

export const metadata = {
  title: "Add equipment",
};

export default function AddEquipmentPage() {
  return (
    <RoleGuard roles={["owner"]}>
      <EquipmentForm mode="create" />
    </RoleGuard>
  );
}
