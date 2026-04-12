"use client";

import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Briefcase, 
  GraduationCap, 
  Mail, 
  MapPin, 
  Phone, 
  User, 
  Calendar,
  ExternalLink
} from "lucide-react";

interface ProfileData {
  bio?: string | null;
  skills: string[];
  experience: any[];
  education: any[];
  location?: string | null;
  phone?: string | null;
}

interface ApplicantProfileExpansionProps {
  profile: ProfileData;
  email: string;
  name: string;
}

export function ApplicantProfileExpansion({ profile, email, name }: ApplicantProfileExpansionProps) {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column: Bio & Skills */}
        <div className="md:col-span-2 space-y-8">
          <div className="space-y-4">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-primary border-l-4 border-primary pl-3 flex items-center gap-2">
              <User className="h-3 w-3" /> About the Candidate
            </h4>
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm leading-relaxed text-gray-600 font-medium">
              {profile.bio || "No bio provided by the candidate."}
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-primary border-l-4 border-primary pl-3">
              Skills & Expertise
            </h4>
            <div className="flex flex-wrap gap-2">
              {profile.skills.length > 0 ? (
                profile.skills.map((skill, index) => (
                  <Badge 
                    key={index} 
                    variant="secondary" 
                    className="bg-gray-50 text-gray-700 hover:bg-primary/10 hover:text-primary border-gray-100 px-3 py-1.5 rounded-xl font-bold transition-colors"
                  >
                    {skill}
                  </Badge>
                ))
              ) : (
                <span className="text-gray-400 text-sm italic font-medium">No skills listed.</span>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Key Info */}
        <div className="space-y-6">
          <h4 className="text-[10px] font-black uppercase tracking-widest text-primary border-l-4 border-primary pl-3">
            Contact Information
          </h4>
          <div className="bg-gray-50/50 p-6 rounded-2xl border border-gray-100 space-y-4 shadow-inner">
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-gray-400" />
              <div>
                <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Email Address</p>
                <p className="text-sm font-bold text-gray-900">{email}</p>
              </div>
            </div>
            {profile.phone && (
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-gray-400" />
                <div>
                  <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Phone Number</p>
                  <p className="text-sm font-bold text-gray-900">{profile.phone}</p>
                </div>
              </div>
            )}
            {profile.location && (
              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-gray-400" />
                <div>
                  <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Location</p>
                  <p className="text-sm font-bold text-gray-900">{profile.location}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <Separator className="bg-gray-100" />

      {/* Experience & Education Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Experience Timeline */}
        <div className="space-y-6">
          <h4 className="text-[10px] font-black uppercase tracking-widest text-primary border-l-4 border-primary pl-3 flex items-center gap-2">
            <Briefcase className="h-3 w-3" /> Professional Experience
          </h4>
          <div className="space-y-6 pl-2">
            {profile.experience.length > 0 ? (
              profile.experience.map((exp, index) => (
                <div key={index} className="relative pl-6 border-l-2 border-gray-100 pb-1">
                  <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-white border-4 border-primary shadow-sm" />
                  <div className="space-y-1">
                    <h5 className="font-black text-gray-900">{exp.position}</h5>
                    <p className="text-sm font-bold text-primary">{exp.company}</p>
                    <div className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest pt-1">
                      <Calendar className="h-3 w-3" />
                      {exp.startDate} — {exp.current ? "Present" : exp.endDate}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-400 text-sm italic font-medium">No experience listed.</p>
            )}
          </div>
        </div>

        {/* Education Timeline */}
        <div className="space-y-6">
          <h4 className="text-[10px] font-black uppercase tracking-widest text-primary border-l-4 border-primary pl-3 flex items-center gap-2">
            <GraduationCap className="h-3 w-3" /> Academic Background
          </h4>
          <div className="space-y-6 pl-2">
            {profile.education.length > 0 ? (
              profile.education.map((edu, index) => (
                <div key={index} className="relative pl-6 border-l-2 border-gray-100 pb-1">
                  <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-white border-4 border-slate-900 shadow-sm" />
                  <div className="space-y-1">
                    <h5 className="font-black text-gray-900">{edu.degree}</h5>
                    <p className="text-sm font-bold text-slate-700">{edu.institution}</p>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest pt-1 italic">{edu.field}</p>
                    <div className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest pt-1">
                      <Calendar className="h-3 w-3" />
                      Graduated {edu.graduationYear}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-400 text-sm italic font-medium">No education listed.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
