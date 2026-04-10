"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Briefcase, LayoutDashboard, LogOut, PlusCircle, Search, User, Menu } from "lucide-react";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { NotificationBell } from "./NotificationBell";

export default function Navbar() {
  const { data: session } = useSession();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();

  const userRole = (session?.user as any)?.role;

  const isDashboard = pathname.startsWith("/job-seeker") || pathname.startsWith("/employer");

  if (isDashboard) return null;

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50 px-4 md:px-0 font-sans">
      <div className="container flex h-16 items-center justify-between mx-auto">
        <Link href="/" className="flex items-center gap-2 transition-opacity hover:opacity-80">
          <Briefcase className="h-6 w-6 text-primary" />
          <span className="text-xl font-bold tracking-tight">JobPortal</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-1">
          {session ? (
            <>
              {userRole === "EMPLOYER" ? (
                <>
                  <Link href="/employer/dashboard">
                    <Button variant="ghost" className="gap-2">
                      <LayoutDashboard className="h-4 w-4" />
                      Dashboard
                    </Button>
                  </Link>
                  <Link href="/jobs/new">
                    <Button variant="ghost" className="gap-2">
                      <PlusCircle className="h-4 w-4" />
                      Post a Job
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/job-seeker/dashboard">
                    <Button variant="ghost" className="gap-2">
                      <LayoutDashboard className="h-4 w-4" />
                      Dashboard
                    </Button>
                  </Link>
                  <Link href="/jobs">
                    <Button variant="ghost" className="gap-2">
                      <Search className="h-4 w-4" />
                      Find Jobs
                    </Button>
                  </Link>
                </>
              )}

              <div className="flex items-center gap-2">
                <NotificationBell />
                <Separator orientation="vertical" className="h-6 mx-2" />
                <DropdownMenu>
                  <DropdownMenuTrigger 
                  render={
                    <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                      <Avatar>
                        <AvatarImage src={session.user?.image || ""} alt={session.user?.name || ""} />
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {session.user?.name?.charAt(0).toUpperCase() || <User />}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  } />
                  <DropdownMenuContent className="w-56" align="end">
                    <DropdownMenuGroup>
                      <DropdownMenuLabel className="font-normal font-sans">
                        <div className="flex flex-col space-y-1">
                          <p className="text-sm font-medium leading-none">{session.user?.name}</p>
                          <p className="text-xs leading-none text-muted-foreground">
                            {session.user?.email}
                          </p>
                        </div>
                      </DropdownMenuLabel>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="cursor-pointer font-sans">
                      <Link href={userRole === "EMPLOYER" ? "/employer/profile" : "/job-seeker/profile"}>
                        <User className="mr-2 h-4 w-4" />
                        <span>Profile</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem 
                      className="cursor-pointer text-destructive focus:text-destructive font-sans"
                      onClick={() => signOut({ callbackUrl: "/" })}
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Log out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/login">
                <Button variant="ghost">Sign In</Button>
              </Link>
              <Link href="/register">
                <Button className="shadow-md transition-all hover:scale-105">Get Started</Button>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Navigation Toggle */}
        <div className="md:hidden">
          <Button variant="ghost" size="icon" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            <Menu className="h-6 w-6" />
          </Button>
        </div>
      </div>

      {/* Mobile Menu (Simplified) */}
      {isMenuOpen && (
        <div className="md:hidden border-t p-4 flex flex-col gap-2 bg-background">
          {session ? (
            <>
               <Button 
                variant="ghost" 
                className="justify-start gap-2" 
                onClick={() => signOut({ callbackUrl: "/" })}
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link href="/login" onClick={() => setIsMenuOpen(false)}>
                <Button variant="ghost" className="w-full justify-start">Sign In</Button>
              </Link>
              <Link href="/register" onClick={() => setIsMenuOpen(false)}>
                <Button className="w-full justify-start">Get Started</Button>
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}

function Separator({ className, orientation = "horizontal" }: { className?: string, orientation?: "horizontal" | "vertical" }) {
  return (
    <div 
      className={`bg-border shrink-0 ${orientation === "horizontal" ? "h-[1px] w-full" : "h-full w-[1px]"} ${className}`} 
    />
  );
}
