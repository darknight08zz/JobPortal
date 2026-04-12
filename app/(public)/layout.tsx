import { PublicNavbar } from "@/components/PublicNavbar";
import { LandingFooter } from "@/components/LandingFooter";
import { Geist } from "next/font/google";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`${geistSans.variable} flex flex-col min-h-screen font-sans`}>
      <PublicNavbar />
      <main className="flex-grow">
        {children}
      </main>
      <LandingFooter />
    </div>
  );
}
