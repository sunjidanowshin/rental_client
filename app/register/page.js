import AuthShell from "@/components/auth/AuthShell";
import RegisterForm from "@/components/auth/RegisterForm";

export const metadata = {
  title: "Register",
};

export default async function RegisterPage({ searchParams }) {
  const params = await searchParams;

  return (
    <AuthShell
      title="Create your account"
      description="Join RentGear to rent equipment from verified owners — or list your own gear."
    >
      <RegisterForm
        oauthError={params?.error}
        oauthErrorDescription={params?.error_description}
      />
    </AuthShell>
  );
}
