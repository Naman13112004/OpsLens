import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { getUserById } from "@/services/user.service";
import { DashboardShell } from "@/components/layout/DashboardShell";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Dashboard",
    template: "%s | OpsLens",
  },
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Read session from cookie (server-side)
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  // Fetch fresh user data from DB to get latest avatar/name/role
  const user = await getUserById(session.sub);
  if (!user || !user.isActive) {
    redirect("/login");
  }

  return (
    <DashboardShell
      name={user.name}
      email={user.email}
      role={user.role}
      avatarUrl={user.avatarUrl}
    >
      {children}
    </DashboardShell>
  );
}
