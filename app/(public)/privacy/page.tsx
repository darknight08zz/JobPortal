import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldCheck, Lock, Eye, FileText, UserCheck, Mail } from "lucide-react";

export const metadata = {
  title: "Privacy Policy | JobPortal",
  description: "Learn how JobPortal protects your data and privacy.",
};

export default function PrivacyPolicyPage() {
  const lastUpdated = "April 12, 2025";

  return (
    <div className="container mx-auto py-20 px-4 md:px-6 max-w-4xl">
      <div className="text-center mb-16 space-y-4">
        <h1 className="text-5xl font-black tracking-tight text-gray-900">Privacy Policy</h1>
        <p className="text-gray-500 font-medium">Last updated: {lastUpdated}</p>
      </div>

      <div className="space-y-12">
        {/* Introduction */}
        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-black text-gray-900">1. Our Commitment</h2>
          </div>
          <p className="text-gray-600 leading-relaxed font-medium">
            At JobPortal, your privacy is our priority. This policy explains how we collect, use, and protect your personal information when you use our platform to find jobs or hire talent.
          </p>
        </section>

        {/* Data Collection */}
        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
              <FileText className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-black text-gray-900">2. Data We Collect</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-none shadow-[0_4px_20px_rgb(0,0,0,0.03)] bg-gray-50/50 rounded-2xl">
              <CardHeader>
                <CardTitle className="text-sm font-bold uppercase tracking-wider text-primary">For Job Seekers</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-gray-600 space-y-2 font-medium">
                <p>• Name and contact information</p>
                <p>• Professional resume and work history</p>
                <p>• Profile biography and skills</p>
                <p>• Application history and status</p>
              </CardContent>
            </Card>
            <Card className="border-none shadow-[0_4px_20px_rgb(0,0,0,0.03)] bg-gray-50/50 rounded-2xl">
              <CardHeader>
                <CardTitle className="text-sm font-bold uppercase tracking-wider text-primary">For Employers</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-gray-600 space-y-2 font-medium">
                <p>• Company details and brand information</p>
                <p>• Direct contact person information</p>
                <p>• Job listing content and requirements</p>
                <p>• Hiring preferences</p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Usage */}
        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
              <Eye className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-black text-gray-900">3. How We Use Data</h2>
          </div>
          <p className="text-gray-600 leading-relaxed font-medium">
            We use your data strictly to facilitate the recruitment process. This includes matching seekers with jobs, enabling employer-seeker communication, and improving our platform's performance through anonymized analytics.
          </p>
        </section>

        {/* Protection */}
        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
              <Lock className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-black text-gray-900">4. Security Measures</h2>
          </div>
          <p className="text-gray-600 leading-relaxed font-medium">
            We employ industry-standard encryption and security protocols (including TLS/SSL) to protect your data. Resumes are stored in restricted access environments, and we regularly audit our systems for vulnerabilities.
          </p>
        </section>

        {/* Rights */}
        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
              <UserCheck className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-black text-gray-900">5. Your Rights (GDPR/CCPA)</h2>
          </div>
          <p className="text-gray-600 leading-relaxed font-medium">
            You have the right to access, rectify, or delete your data at any time. We provide a <strong>Voluntary Right to Erasure</strong> through your profile settings, which immediately and permanently removes all your personal information from our active databases.
          </p>
        </section>

        {/* Contact */}
        <section className="bg-muted/30 p-8 rounded-3xl border border-muted space-y-4">
          <div className="flex items-center gap-3">
            <Mail className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-black text-gray-900">Contact Privacy Team</h2>
          </div>
          <p className="text-sm text-gray-600 font-medium">
            For any questions regarding your data or to exercise your legal rights, please contact our Data Protection Officer at 
            <a href="mailto:privacy@jobportal.io" className="text-primary font-bold ml-1 hover:underline">privacy@jobportal.io</a>.
          </p>
        </section>
      </div>
    </div>
  );
}
