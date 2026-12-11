import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import AuthLayout from "@/components/AuthLayout";
import { getSession } from "@/lib/auth-server";

export const metadata = { title: "Create account — Momentum" };

export default async function SignUpPage() {
  const session = await getSession();
  if (session?.user) redirect("/");

  return (
    <AuthLayout
      title="Start your streak."
      description="Create an account with your email. Your progress is saved to it."
    >
      <AuthForm mode="sign-up" />
    </AuthLayout>
  );
}
