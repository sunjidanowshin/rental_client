import PrivateRoute from "@/components/auth/PrivateRoute";

export const metadata = {
  title: "Dashboard",
};

export default function DashboardLayout({ children }) {
  return <PrivateRoute>{children}</PrivateRoute>;
}
