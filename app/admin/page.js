import AdminLoginForm from "../components/admin/AdminLoginForm";

export const metadata = {
  title: "Admin Sign In | Portfolio",
  description: "Passwordless Email OTP sign-in for portfolio administration.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLoginPage() {
  return <AdminLoginForm />;
}
