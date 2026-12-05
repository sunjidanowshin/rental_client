import ComingSoon from "@/components/ComingSoon";

export const metadata = {
  title: "Login",
};

export default function LoginPage() {
  return (
    <ComingSoon
      title="Welcome back"
      description="Login with email and password or Google is coming next, powered by BetterAuth."
      note="Authentication is part of the next milestone."
    />
  );
}
