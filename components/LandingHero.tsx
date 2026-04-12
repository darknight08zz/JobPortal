"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2, Star, Users } from "lucide-react";

export function LandingHero() {
  return (
    <section className="relative overflow-hidden pt-32 pb-20 md:pt-48 md:pb-32 font-sans px-4">
      {/* Background Orbs */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 -z-10 w-full max-w-6xl aspect-square bg-gradient-to-br from-primary/5 via-primary/2 to-transparent rounded-full blur-3xl opacity-50" />
      
      <div className="container mx-auto px-4 text-center max-w-4xl space-y-10">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/5 border border-primary/10 text-primary animate-in fade-in slide-in-from-top-2 duration-500">
          <Star className="h-4 w-4 fill-primary" />
          <span className="text-[10px] font-black uppercase tracking-widest">The #1 Talent Platform for SaaS</span>
        </div>

        {/* Headline */}
        <h1 className="text-4xl md:text-7xl font-black tracking-tight text-foreground leading-[1.1] animate-in fade-in slide-in-from-top-4 duration-700 delay-100">
          Find Work That <br className="hidden sm:block" />
          <span className="text-primary italic">Fits Your Life.</span>
        </h1>

        {/* Subheadline */}
        <p className="text-xl md:text-2xl font-medium text-muted-foreground max-w-2xl mx-auto leading-relaxed animate-in fade-in slide-in-from-top-6 duration-700 delay-200">
          Browse thousands of verified listings from top companies. <br className="hidden md:block" />
          Join over 10,000 professionals and apply in seconds.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-300">
          <Link href="/jobs" className="w-full sm:w-auto">
            <Button className="w-full h-14 px-10 rounded-2xl font-black text-lg bg-primary text-primary-foreground hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-primary/20">
              Browse Jobs <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
          <Link href="/register?role=employer" className="w-full sm:w-auto">
            <Button variant="outline" className="w-full h-14 px-10 rounded-2xl font-black text-lg border-border hover:bg-muted transition-all text-foreground">
              Post a Job
            </Button>
          </Link>
        </div>

        {/* Social Proof */}
        <div className="pt-16 border-t border-border animate-in fade-in duration-1000 delay-500">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mb-8">Trusted by industry leaders worldwide</p>
          <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16">
            <div className="flex flex-col items-center">
              <span className="text-2xl font-black text-foreground">500+</span>
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Active Jobs</span>
            </div>
            <div className="h-4 w-px bg-border hidden sm:block" />
            <div className="flex flex-col items-center">
              <span className="text-2xl font-black text-foreground">200+</span>
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Companies</span>
            </div>
            <div className="h-4 w-px bg-border hidden sm:block" />
            <div className="flex flex-col items-center">
              <span className="text-2xl font-black text-foreground">10,000+</span>
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Job Seekers</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
