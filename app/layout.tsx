import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_SOCIAL_IMAGE,
  SITE_NAME,
  SITE_URL,
} from "../lib/seo";
import "./globals.css";
import "./communications.css";
import ScrollRevealObserver from "./scroll-reveal";
import ServiceWorkerCleanup from "./service-worker-cleanup";
import QueryProvider from "./query-provider";

export const metadata: Metadata = {
  verification: {
    google: "EQrvF3CwMIne_jC_bKkbbiauE2GE0MwXQciKocLmDzI",
  },
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} | Artisan Sourdough in Kampala, Uganda`,
    template: `%s | ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  openGraph: {
    siteName: SITE_NAME,
    title: `${SITE_NAME} | Artisan Sourdough & Gluten-Free Bakery in Uganda`,
    description: DEFAULT_DESCRIPTION,
    type: "website",
    images: [{ url: DEFAULT_SOCIAL_IMAGE, alt: `${SITE_NAME} artisan bakes` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | Artisan Sourdough & Gluten-Free Bakery in Uganda`,
    description: DEFAULT_DESCRIPTION,
    images: [DEFAULT_SOCIAL_IMAGE],
  },
  icons: {
    icon: [
      {
        url: "/logo%20-%20192x192.png",
        type: "image/png",
        sizes: "192x192",
      },
      {
        url: "/logo%20512x512.png",
        type: "image/png",
        sizes: "512x512",
      },
    ],
    apple: "/logo%20-%20192x192.png",
  },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "white" },
    { media: "(prefers-color-scheme: dark)", color: "black" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <ServiceWorkerCleanup />
        <ScrollRevealObserver />
        <QueryProvider>{children}</QueryProvider>
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  );
}
