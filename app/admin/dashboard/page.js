import AdminDashboardClient from "../../components/admin/AdminDashboardClient";

export const metadata = {
  title: "Admin Dashboard | Portfolio",
  description: "Protected portfolio content administration dashboard.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminDashboardPage() {
  return <AdminDashboardClient />;
}
