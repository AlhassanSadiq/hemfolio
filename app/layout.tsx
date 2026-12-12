import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppSplash } from "@/components/app-splash";
import startupImages from "@/lib/startup-images.json";
export const metadata: Metadata = {
  title: { default: "HEMFOLIO | Tailoring workspace", template: "%s | HEMFOLIO" },
  description:
    "Precision in every measurement. Your private tailoring workspace.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "HEMFOLIO",
    startupImage: startupImages,
  },
  icons: { apple: "/icons/apple-touch-icon.png", icon: "/icons/icon-192.png" },
  robots: { index: false, follow: false },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: "#1C1D1A",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AppSplash />
        {children}
      </body>
    </html>
  );
}
