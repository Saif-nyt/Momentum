import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import AuthLayout from "@/components/AuthLayout";
import { getSession } from "@/lib/auth-server";

export const metadata = { title: "Sign in — Momentum" };

export default async function SignInPage() {
  const session = await getSession();
  if (session?.user) redirect("/");

  return (
    <AuthLayout
      title="Welcome back."
      description="Sign in with your email and password to pick up where you left off."
    >
      <AuthForm mode="sign-in" />
    </AuthLayout>
  );
}
