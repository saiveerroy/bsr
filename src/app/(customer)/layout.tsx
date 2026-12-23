import { prisma } from "@/lib/prisma";
import { getCurrentCustomer } from "@/lib/auth";
import { getSiteSettings } from "@/lib/site-data";
import { CustomerShell } from "@/components/CustomerShell";

export const dynamic = "force-dynamic";

export default async function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, customer] = await Promise.all([
    getSiteSettings(),
    getCurrentCustomer().catch(() => null),
  ]);

  let unreadNotifications = 0;
  if (customer) {
    unreadNotifications = await prisma.notification
      .count({
        where: {
          isRead: false,
          OR: [
            { recipientType: "CUSTOMER", userId: customer.id },
            { recipientType: "ALL_CUSTOMERS" },
          ],
        },
      })
      .catch(() => 0);
  }

  return (
    <CustomerShell
      settings={settings}
      customer={customer}
      unreadNotifications={unreadNotifications}
    >
      {children}
    </CustomerShell>
  );
}
