import Link from "next/link";
import { BriefcaseBusiness, Github, Twitter, Linkedin, Facebook } from "lucide-react";

export function LandingFooter() {
  return (
    <footer className="bg-background border-t border-border font-sans">
      <div className="container mx-auto px-4 md:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Column 1: Brand */}
          <div className="space-y-6">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground">
                <BriefcaseBusiness className="h-5 w-5" />
              </div>
              <span className="text-xl font-black tracking-tight text-foreground">JobPortal</span>
            </Link>
            <p className="text-sm font-medium text-muted-foreground leading-relaxed max-w-xs">
              The modern standard for recruitment. Connecting the world's most talented individuals with the most prestigious companies.
            </p>
            <div className="flex gap-4">
              <Link href="#" className="p-2 bg-muted rounded-lg text-muted-foreground hover:text-primary transition-colors">
                <Twitter className="h-4 w-4" />
              </Link>
              <Link href="#" className="p-2 bg-muted rounded-lg text-muted-foreground hover:text-primary transition-colors">
                <Linkedin className="h-4 w-4" />
              </Link>
              <Link href="#" className="p-2 bg-muted rounded-lg text-muted-foreground hover:text-primary transition-colors">
                <Facebook className="h-4 w-4" />
              </Link>
              <Link href="#" className="p-2 bg-muted rounded-lg text-muted-foreground hover:text-primary transition-colors">
                <Github className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Column 2: Seekers */}
          <div className="space-y-6">
            <h4 className="text-xs font-black uppercase tracking-widest text-foreground">For Seekers</h4>
            <ul className="space-y-4">
              <li><Link href="/jobs" className="text-sm font-bold text-muted-foreground hover:text-primary transition-colors">Browse Jobs</Link></li>
              <li><Link href="#" className="text-sm font-bold text-muted-foreground hover:text-primary transition-colors">Job Alerts</Link></li>
              <li><Link href="#" className="text-sm font-bold text-muted-foreground hover:text-primary transition-colors">Career Advice</Link></li>
              <li><Link href="#" className="text-sm font-bold text-muted-foreground hover:text-primary transition-colors">Resume Builder</Link></li>
            </ul>
          </div>

          {/* Column 3: Employers */}
          <div className="space-y-6">
            <h4 className="text-xs font-black uppercase tracking-widest text-foreground">For Employers</h4>
            <ul className="space-y-4">
              <li><Link href="/register?role=employer" className="text-sm font-bold text-muted-foreground hover:text-primary transition-colors">Post a Job</Link></li>
              <li><Link href="#" className="text-sm font-bold text-muted-foreground hover:text-primary transition-colors">Hiring Solutions</Link></li>
              <li><Link href="#" className="text-sm font-bold text-muted-foreground hover:text-primary transition-colors">Pricing</Link></li>
              <li><Link href="#" className="text-sm font-bold text-muted-foreground hover:text-primary transition-colors">Talent Pipeline</Link></li>
            </ul>
          </div>

          {/* Column 4: Company */}
          <div className="space-y-6">
            <h4 className="text-xs font-black uppercase tracking-widest text-foreground">Company</h4>
            <ul className="space-y-4">
              <li><Link href="#" className="text-sm font-bold text-muted-foreground hover:text-primary transition-colors">About Us</Link></li>
              <li><Link href="#" className="text-sm font-bold text-muted-foreground hover:text-primary transition-colors">Contact</Link></li>
              <li><Link href="#" className="text-sm font-bold text-muted-foreground hover:text-primary transition-colors">Support</Link></li>
              <li><Link href="#" className="text-sm font-bold text-muted-foreground hover:text-primary transition-colors">Partnerships</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-xs font-bold text-muted-foreground">© 2025 JobPortal. All rights reserved.</p>
          <div className="flex gap-8">
            <Link href="/privacy" className="text-xs font-bold text-muted-foreground hover:text-primary transition-colors">Privacy Policy</Link>

            <Link href="#" className="text-xs font-bold text-muted-foreground hover:text-primary transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
