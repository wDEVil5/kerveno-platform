import type { Metadata, Viewport } from "next";
import { Manrope, Inter } from "next/font/google";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { AnalyticsConsent } from "@/features/analytics/analytics-consent";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description: "Tecnología bien diseñada. Negocios mejor preparados.",
  manifest: "/manifest.webmanifest",
  openGraph: { siteName: SITE_NAME, locale: "es_CL", type: "website" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${manrope.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <AnalyticsConsent />
      </body>
    </html>
  );
}
