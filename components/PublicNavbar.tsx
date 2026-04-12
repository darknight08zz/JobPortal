"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { BriefcaseBusiness, Menu, X } from "lucide-react";

export function PublicNavbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300 font-sans",
        isScrolled 
          ? "bg-background/80 backdrop-blur-md border-b border-border py-3" 
          : "bg-transparent py-5"
      )}
    >
      <div className="container mx-auto px-4 md:px-6 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform">
            <BriefcaseBusiness className="h-6 w-6" />
          </div>
          <span className={cn(
            "text-xl font-black tracking-tight transition-colors",
            isScrolled ? "text-foreground" : "text-foreground"
          )}>
            JobPortal
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-8">
          <Link href="/jobs" className="text-sm font-bold text-muted-foreground hover:text-primary transition-colors">
            Browse Jobs
          </Link>
          <div className="h-4 w-px bg-border" />
          <Link href="/login">
            <Button variant="ghost" className="font-bold text-muted-foreground hover:text-primary rounded-xl">
              Sign In
            </Button>
          </Link>
          <Link href="/register?role=employer">
            <Button className="font-black rounded-xl px-6 bg-primary text-primary-foreground shadow-lg shadow-primary/10 hover:shadow-primary/20 transition-all">
              Post a Job
            </Button>
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button 
          className="md:hidden p-2 text-foreground"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-background border-b border-border p-6 space-y-4 animate-in fade-in slide-in-from-top-2">
          <Link 
            href="/jobs" 
            className="block text-lg font-bold text-foreground"
            onClick={() => setMobileMenuOpen(false)}
          >
            Browse Jobs
          </Link>
          <div className="flex flex-col gap-3 pt-4 border-t border-border">
            <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="outline" className="w-full font-bold rounded-xl h-12">
                Sign In
              </Button>
            </Link>
            <Link href="/register?role=employer" onClick={() => setMobileMenuOpen(false)}>
              <Button className="w-full font-black rounded-xl h-12">
                Post a Job
              </Button>
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
