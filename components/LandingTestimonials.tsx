import { Quote, Star } from "lucide-react";
import { cn } from "@/lib/utils";

const testimonials = [
  {
    quote: "The hiring pipeline is incredibly intuitive. We managed to hire three senior engineers in half the time it usually takes us using other platforms.",
    author: "Sarah Jenkins",
    role: "Head of Talent at Velocity",
    image: "SJ"
  },
  {
    quote: "As a job seeker, the experience was seamless. I applied to four verified listings and got interviews with three of them within a week.",
    author: "Marcus Chen",
    role: "Senior Full Stack Dev",
    image: "MC"
  },
  {
    quote: "Integration with our existing HR workflow was painless. The quality of candidates on JobPortal is consistently higher than what we see elsewhere.",
    author: "Elena Rodriguez",
    role: "HR Director at InnovateX",
    image: "ER"
  }
];

const logos = [
  "Company A", "Company B", "Company C", "Company D", "Company E"
];

export function LandingTestimonials() {
  return (
    <section className="py-24 bg-muted/50 font-sans">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-2xl mx-auto mb-20 space-y-4">
          <h2 className="text-sm font-black uppercase tracking-[0.2em] text-primary">Success Stories</h2>
          <h3 className="text-4xl md:text-5xl font-black tracking-tight text-foreground leading-tight">
            Trusted by the world's most ambitious teams.
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-24">
          {testimonials.map((item, index) => (
            <div key={index} className="bg-card p-10 rounded-[2.5rem] border border-border shadow-sm space-y-8 relative hover:border-primary/20 transition-all hover:shadow-xl hover:shadow-primary/5 group">
              <Quote className="h-10 w-10 text-primary/10 absolute top-8 right-10" />
              
              <div className="flex gap-1 text-amber-400">
                {[1, 2, 3, 4, 5].map(i => <Star key={i} className="h-4 w-4 fill-current" />)}
              </div>

              <p className="text-lg font-medium text-muted-foreground leading-relaxed italic">
                "{item.quote}"
              </p>

              <div className="flex items-center gap-4 pt-4">
                <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center text-muted-foreground font-black text-xs border border-border">
                  {item.image}
                </div>
                <div>
                  <p className="font-black text-foreground leading-none">{item.author}</p>
                  <p className="text-xs font-bold text-muted-foreground mt-1 uppercase tracking-widest">{item.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Company Logos Row */}
        <div className="pt-20 border-t border-border">
          <p className="text-center text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/50 mb-12">Empowering teams at brands you love</p>
          <div className="flex flex-wrap justify-center items-center gap-12 md:gap-24 opacity-30 grayscale hover:grayscale-0 transition-all duration-700">
            {logos.map((logo, index) => (
              <div key={index} className="text-xl font-black text-foreground tracking-tighter uppercase italic px-4 py-2 border-2 border-border/50 rounded-xl">
                 {logo}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
