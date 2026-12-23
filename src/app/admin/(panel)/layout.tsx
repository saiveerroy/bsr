import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentAdmin } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const unreadNotifications = await prisma.notification
    .count({ where: { recipientType: "ADMIN", isRead: false } })
    .catch(() => 0);

  return (
    <AdminShell admin={admin} unreadNotifications={unreadNotifications}>
      {children}
    </AdminShell>
  );
}
