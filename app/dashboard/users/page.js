import RoleGuard from "@/components/dashboard/RoleGuard";
import UsersTable from "@/components/dashboard/UsersTable";

export const metadata = {
  title: "All users",
};

export default function DashboardUsersPage() {
  return (
    <RoleGuard roles={["admin"]}>
      <UsersTable />
    </RoleGuard>
  );
}
