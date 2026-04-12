import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { jobSeekerProfileSchema } from "@/lib/validations";
import { NextResponse } from "next/server";
import { getSignedResumeUrl } from "@/lib/cloudinary";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any).role !== "JOB_SEEKER") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const [profile, user] = await Promise.all([
      db.jobSeekerProfile.findUnique({
        where: { userId },
      }),
      db.user.findUnique({
        where: { id: userId },
        select: { password: true },
      }),
    ]);

    const hasPassword = !!user?.password;

    if (profile) {
      if (profile.resumePublicId && profile.resumeUrl) {
        // Return a signed URL instead of the raw one
        (profile as any).resumeUrl = getSignedResumeUrl(profile.resumePublicId);
      }
      return NextResponse.json({ ...profile, hasPassword });
    }

    return NextResponse.json({ profile, hasPassword });

  } catch (error) {

    console.error("Profile GET error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any).role !== "JOB_SEEKER") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const body = await req.json();
    const validatedData = jobSeekerProfileSchema.parse(body);

    const profile = await db.jobSeekerProfile.update({
      where: { userId },
      data: {
        ...validatedData,
      },
    });

    return NextResponse.json(profile);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return NextResponse.json({ message: "Invalid data", errors: error.errors }, { status: 400 });
    }
    console.error("Job Seeker profile update error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
