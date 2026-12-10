import AnalyticsView from "@/components/dashboard/AnalyticsView";
import RoleGuard from "@/components/dashboard/RoleGuard";

export const metadata = {
  title: "Analytics",
};

export default function AnalyticsPage() {
  return (
    <RoleGuard roles={["owner", "admin"]}>
      <AnalyticsView />
    </RoleGuard>
  );
}
