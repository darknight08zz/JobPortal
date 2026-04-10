import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Providers } from "@/components/Providers";
import Navbar from "@/components/Navbar";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "JobPortal — Find Your Dream Job | Hire Top Talent",
    template: "%s | JobPortal",
  },
  description: "Connecting world-class talent with exceptional opportunities. Browse 500+ active listings today.",
  keywords: ["jobs", "hiring", "talent", "career", "employment", "remote work"],
  authors: [{ name: "JobPortal Team" }],
  creator: "JobPortal Inc.",
  metadataBase: new URL(process.env.NEXTAUTH_URL || "http://localhost:3000"),
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "JobPortal",
    title: "JobPortal — Find Your Dream Job",
    description: "Connecting world-class talent with exceptional opportunities.",
  },
};

import { TooltipProvider } from "@/components/ui/tooltip";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        <Providers>
          <TooltipProvider>
            <Navbar />
            <main className="flex-1">
              {children}
            </main>
          </TooltipProvider>
        </Providers>
      </body>
    </html>
  );
}
