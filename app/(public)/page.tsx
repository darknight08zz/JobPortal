import { LandingHero } from "@/components/LandingHero";
import { LandingJobPreview } from "@/components/LandingJobPreview";
import { LandingHowItWorks } from "@/components/LandingHowItWorks";
import { LandingTestimonials } from "@/components/LandingTestimonials";
import { LandingCTA } from "@/components/LandingCTA";

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <LandingHero />
      
      {/* Live Job Preview (Server Component) */}
      <LandingJobPreview />
      
      <LandingHowItWorks />
      
      <LandingTestimonials />
      
      <LandingCTA />
    </div>
  );
}
