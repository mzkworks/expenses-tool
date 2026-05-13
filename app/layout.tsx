import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Aurora } from "@/components/aurora";

export const metadata: Metadata = {
  title: "Worth",
  description: "Personal net-worth tracker.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Worth",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: "/icon-512.png",
    apple: "/icon-180.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Aurora />
        {children}
      </body>
    </html>
  );
}
