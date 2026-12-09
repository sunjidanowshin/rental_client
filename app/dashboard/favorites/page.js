import RoleGuard from "@/components/dashboard/RoleGuard";
import FavoritesTable from "@/components/dashboard/FavoritesTable";

export const metadata = {
  title: "Favorites",
};

export default function FavoritesPage() {
  return (
    <RoleGuard roles={["customer"]}>
      <FavoritesTable />
    </RoleGuard>
  );
}
