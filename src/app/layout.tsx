import type { Metadata, Viewport } from "next";
import "./globals.css";
import { getSiteSettings } from "@/lib/site-data";
import { MotionProvider } from "@/components/MotionPrimitives";

export const viewport: Viewport = {
  themeColor: "#C90000",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: settings.seo.defaultTitle,
      template: `%s | ${settings.companyName}`,
    },
    description: settings.seo.defaultDescription,
    icons: {
      icon: "/images/bsr-logo.jpg",
      apple: "/images/bsr-logo.jpg",
    },
    verification: settings.seo.googleSiteVerification
      ? { google: settings.seo.googleSiteVerification }
      : undefined,
    openGraph: {
      type: "website",
      siteName: settings.companyName,
      title: settings.seo.defaultTitle,
      description: settings.seo.defaultDescription,
      images: [
        {
          url: settings.seo.ogImage || "/images/hero-villa.jpg",
          width: 1200,
          height: 630,
          alt: `${settings.companyName} — ${settings.tagline}`,
        },
      ],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();
  const gaId = settings.seo.googleAnalyticsId?.trim();

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Great+Vibes&family=Inter:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&display=swap"
          rel="stylesheet"
        />
        {gaId ? (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} />
            <script
              dangerouslySetInnerHTML={{
                __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`,
              }}
            />
          </>
        ) : null}
      </head>
      <body className="min-h-screen overflow-x-clip bg-bsr-bg font-sans text-bsr-dark antialiased">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
