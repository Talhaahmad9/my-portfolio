import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export interface AdminUser {
  id?: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
}

export interface AdminSession {
  user: AdminUser;
}

interface AdminContext {
  session: AdminSession;
  user: AdminUser;
}

async function getAdmin(): Promise<AdminContext | null> {
  const session = await auth();

  if (session?.user?.role !== "admin") {
    return null;
  }

  return {
    session: session as AdminSession,
    user: session.user as AdminUser,
  };
}

type AdminCheck =
  | { session: AdminSession; error: null }
  | { session: null; error: string };

/** For actions that return a result instead of throwing. A session only comes back for an admin. */
export async function checkAdmin(): Promise<AdminCheck> {
  try {
    const admin = await getAdmin();

    return admin
      ? { session: admin.session, error: null }
      : { session: null, error: "Unauthorized" };
  } catch (error: unknown) {
    console.error("Admin session check failed:", error);
    return { session: null, error: "Something went wrong. Please try again." };
  }
}

/** For Server Actions and data reads. Throws unless the session is an admin. */
export async function requireAdmin(): Promise<AdminContext> {
  const admin = await getAdmin();

  if (!admin) {
    throw new Error("Unauthorized: Admin session required.");
  }

  return admin;
}

/** For pages and layouts. Redirects to the login page unless the session is an admin. */
export async function requireAdminPage(): Promise<AdminContext> {
  const admin = await getAdmin();

  if (!admin) {
    redirect("/admin");
  }

  return admin;
}
