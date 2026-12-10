import AuthShell from "@/components/auth/AuthShell";
import LoginForm from "@/components/auth/LoginForm";
import { safeRedirect } from "@/lib/validation";

export const metadata = {
  title: "Login",
};

export default async function LoginPage({ searchParams }) {
  const params = await searchParams;

  return (
    <AuthShell
      title="Welcome back"
      description="Login to book equipment, save your favourites, and track every rental."
    >
      <LoginForm
        redirectTo={safeRedirect(params?.redirect)}
        oauthError={params?.error}
        oauthErrorDescription={params?.error_description}
      />
    </AuthShell>
  );
}
