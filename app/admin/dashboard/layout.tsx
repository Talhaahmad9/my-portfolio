import { requireAdminPage } from "@/lib/admin/require-admin";
import type { ReactNode } from "react";
import AdminLayout from "@/components/admin/AdminLayout";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default async function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  const { user } = await requireAdminPage();

  return <AdminLayout email={user.email ?? ""}>{children}</AdminLayout>;
}
