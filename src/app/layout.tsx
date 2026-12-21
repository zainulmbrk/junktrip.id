import type { Metadata } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Plus_Jakarta_Sans } from "next/font/google";
import SiteChrome from "@/components/layout/SiteChrome";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "junktrip.id - Paket Wisata, Sewa Mobil & Motor",
  description:
    "Jelajahi destinasi impian dengan mudah bersama junktrip.id. Menyediakan paket wisata hemat, sewa mobil terawat, dan sewa motor murah.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const gaId = process.env.NEXT_PUBLIC_GA_ID || "";

  return (
    <html lang="id" className={plusJakartaSans.variable}>
      <body className="font-sans antialiased min-h-screen flex flex-col">
        <SiteChrome navbar={<Navbar />} footer={<Footer />}>
          {children}
        </SiteChrome>
        <GoogleAnalytics gaId={gaId} />
      </body>
    </html>
  );
}
