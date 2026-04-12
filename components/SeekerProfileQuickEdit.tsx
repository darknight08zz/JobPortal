"use client";

import { useState } from "react";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { TagInput } from "@/components/ui/tag-input";
import { Label } from "@/components/ui/label";

import { toast } from "sonner";
import { 
  Loader2, 
  Save, 
  Sparkles, 
  FileText, 
  Download, 
  ExternalLink,
  AlertCircle 
} from "lucide-react";
import Link from "next/link";

interface SeekerProfileQuickEditProps {
  profile: any;
}

export function SeekerProfileQuickEdit({ profile }: SeekerProfileQuickEditProps) {
  const [bio, setBio] = useState(profile?.bio || "");
  const [skills, setSkills] = useState<string[]>(profile?.skills || []);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const response = await fetch("/api/profile/job-seeker", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bio, skills }),
      });

      if (!response.ok) throw new Error("Failed to save profile");

      toast.success("Profile updated successfully!");
    } catch (error) {
      console.error(error);
      toast.error("Error saving profile");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-8">
        <Card className="border-none shadow-sm rounded-2xl bg-white">
          <CardHeader className="p-8 border-b border-gray-100 flex flex-row items-center justify-between">
             <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-xl text-primary">
                   <Sparkles className="h-4 w-4" />
                </div>
                <div>
                   <CardTitle className="text-xl font-black">Quick Profile Edit</CardTitle>
                   <CardDescription className="text-xs font-bold uppercase tracking-widest text-gray-400">Update your bio and skills</CardDescription>
                </div>
             </div>
             <Button 
                onClick={handleSave} 
                disabled={isSaving}
                className="rounded-xl font-black gap-2 px-6 h-10 shadow-lg shadow-primary/10 transition-all active:scale-95"
              >
                {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save Changes
             </Button>
          </CardHeader>
          <CardContent className="p-8 space-y-8">
             <div className="space-y-4">
                <Label htmlFor="bio-input" className="text-[10px] font-black uppercase tracking-widest text-gray-400 border-l-2 border-primary pl-2">Professional Bio</Label>
                <Textarea 
                   id="bio-input"
                   value={bio}
                   onChange={(e) => setBio(e.target.value)}
                   placeholder="Share your story..."
                   className="min-h-[150px] rounded-xl border-gray-200 bg-gray-50/50 focus:bg-white transition-colors font-medium text-sm leading-relaxed"
                />
             </div>

             <div className="space-y-4">
                <Label htmlFor="skills-input" className="text-[10px] font-black uppercase tracking-widest text-gray-400 border-l-2 border-primary pl-2">Key Skills</Label>
                <div id="skills-input">
                  <TagInput 
                     value={skills}
                     onChange={setSkills}
                     placeholder="Add a skill..."
                  />
                </div>
             </div>

          </CardContent>
        </Card>
      </div>

      <div className="space-y-8">
         <Card className="border-none shadow-sm rounded-2xl bg-white overflow-hidden">
            <CardHeader className="p-8 pb-4">
               <CardTitle className="text-lg font-black">Resume Management</CardTitle>
               <CardDescription className="text-xs font-bold uppercase tracking-widest text-gray-400">Your professional CV</CardDescription>
            </CardHeader>
            <CardContent className="p-8 pt-0 space-y-6">
               {profile?.resumeUrl ? (
                 <div className="p-6 rounded-2xl border-2 border-dashed border-primary/20 bg-primary/[0.02] flex flex-col items-center gap-4 text-center">
                    <div className="w-16 h-16 rounded-full bg-white shadow-sm flex items-center justify-center border border-primary/10">
                       <FileText className="h-8 w-8 text-primary" />
                    </div>
                    <div>
                       <p className="font-black text-gray-900 line-clamp-1">{profile.resumeFileName || "Your Resume"}</p>
                       <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Ready for applications</p>
                    </div>
                    <div className="flex gap-2 w-full pt-2">
                       <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="flex-1">
                          <Button variant="outline" className="w-full rounded-xl font-black text-xs gap-2 border-gray-100">
                             <Download className="h-3 w-3" /> Preview
                          </Button>
                       </a>
                       <Link href="/job-seeker/profile" className="flex-1">
                          <Button variant="default" className="w-full rounded-xl font-black text-xs gap-2">
                             <ExternalLink className="h-3 w-3" /> Update
                          </Button>
                       </Link>
                    </div>
                 </div>
               ) : (
                 <div className="p-10 rounded-2xl border-2 border-dashed border-gray-100 bg-gray-50 flex flex-col items-center gap-4 text-center">
                    <AlertCircle className="h-8 w-8 text-gray-300" />
                    <p className="text-sm font-bold text-gray-400 leading-tight">No resume uploaded yet. Companies require this to hire you.</p>
                    <Link href="/job-seeker/profile">
                       <Button className="rounded-xl font-black">Upload Resume</Button>
                    </Link>
                 </div>
               )}
            </CardContent>
         </Card>
      </div>
    </div>
  );
}
