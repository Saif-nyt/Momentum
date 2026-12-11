import { redirect } from "next/navigation";
import Dashboard from "@/components/Dashboard";
import { getSession } from "@/lib/auth-server";

export const metadata = { title: "Momentum — Daily developer progress" };

export default async function HomePage() {
  const session = await getSession();
  if (!session?.user) redirect("/sign-in");

  return <Dashboard />;
}
