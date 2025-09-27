import type React from "react";
import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { Suspense } from "react";
import { GoogleMapsProvider } from "@/components/GoogleMapsProvider"; // Import the provider

export const metadata: Metadata = {
  title: "Tapza Hoard Mgmt",
  description: "",
  generator: "",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <Suspense fallback={<div>Loading...</div>}>
          <GoogleMapsProvider> 
            <SiteHeader />
            <main className="max-w-6xl mx-auto px-4 py-8">{children}</main>
          </GoogleMapsProvider>
        </Suspense>
      </body>
    </html>
  );
}