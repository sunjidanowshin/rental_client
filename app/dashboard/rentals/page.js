import RoleGuard from "@/components/dashboard/RoleGuard";
import RentalsView from "@/components/dashboard/RentalsView";

export const metadata = {
  title: "Rentals",
};

export default function RentalsPage() {
  return (
    <RoleGuard roles={["customer", "owner", "admin"]}>
      <RentalsView />
    </RoleGuard>
  );
}
