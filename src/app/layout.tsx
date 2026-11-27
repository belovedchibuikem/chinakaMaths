import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Nunito } from "next/font/google";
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
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${nunito.variable} h-full`}>
      <body className="min-h-full bg-[#e7e1ff] font-sans text-navy antialiased">
        <PwaRegister />
        <LoginRequired />
        {children}
      </body>
    </html>
  );
}
