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

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const localBusinessJsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: settings.companyName,
    description: settings.shortDescription,
    url: siteUrl,
    logo: `${siteUrl}/images/bsr-logo.jpg`,
    image: `${siteUrl}/images/hero-villa.jpg`,
    telephone: `+91${settings.phonePrimary.replace(/[^\d]/g, "").slice(-10)}`,
    email: settings.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Vidyuth Colony, 6th Street, Av Ppa Rao Road",
      addressLocality: "Rajahmundry",
      addressRegion: "Andhra Pradesh",
      postalCode: "533106",
      addressCountry: "IN",
    },
    areaServed: settings.businessLocation,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
      />
      <CustomerShell
        settings={settings}
        customer={customer}
        unreadNotifications={unreadNotifications}
      >
        {children}
      </CustomerShell>
    </>
  );
}
