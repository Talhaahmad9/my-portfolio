import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import LoginForm from "@/components/admin/LoginForm";

export default async function AdminPage() {
  const session = await auth();

  if (session?.user?.role === "admin") {
    redirect("/admin/dashboard");
  }

  return <LoginForm />;
}
