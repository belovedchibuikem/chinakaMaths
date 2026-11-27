import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Nunito } from "next/font/google";
import { PwaInstallPrompt } from "@/components/pwa/install-prompt";
import { PwaRegister } from "@/components/pwa/register";
import { LoginRequired } from "@/features/auth/login-required";
import "./globals.css";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

export const metadata: Metadata = {
  title: "ChinkaMathsSteps",
  description: "Making mathematics easy to learn for primary school.",
  applicationName: "ChinkaMathsSteps",
  appleWebApp: {
    capable: true,
    title: "ChinkaMaths",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#6A38E0",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${nunito.variable} h-full`}>
      <body className="min-h-full bg-[#e7e1ff] font-sans text-navy antialiased">
        <PwaRegister />
        <PwaInstallPrompt />
        <LoginRequired />
        {children}
      </body>
    </html>
  );
}
