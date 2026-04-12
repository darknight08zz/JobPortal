import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== "EMPLOYER") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const userId = (session.user as any).id;

    // Verify ownership
    const employer = await db.employerProfile.findUnique({
      where: { userId },
    });

    if (!employer) {
      return NextResponse.json({ message: "Employer profile not found" }, { status: 404 });
    }

    const jobListing = await db.jobListing.findUnique({
      where: { id },
      include: {
        _count: {
          select: { applications: true }
        }
      }
    });

    if (!jobListing || jobListing.employerId !== employer.id) {
      return NextResponse.json({ message: "Unauthorized or job not found" }, { status: 403 });
    }

    // Fetch all applications with FULL seeker profile details
    const applications = await db.application.findMany({
      where: { jobListingId: id },
      include: {
        jobSeeker: {
          include: {
            user: {
              select: { name: true, email: true, image: true }
            },
          },
        },
      },
      orderBy: { appliedAt: "desc" },
    });

    // Flatten for better frontend usage
    const formattedApps = applications.map(app => ({
      ...app,
      applicantName: app.jobSeeker.user.name,
      applicantEmail: app.jobSeeker.user.email,
      applicantImage: app.jobSeeker.user.image,
      resumeFileName: app.jobSeeker.resumeFileName,
      seekerProfile: {
        bio: app.jobSeeker.bio,
        skills: app.jobSeeker.skills,
        experience: app.jobSeeker.experience,
        education: app.jobSeeker.education,
        location: app.jobSeeker.location,
        phone: app.jobSeeker.phone,
      }
    }));


    return NextResponse.json({
      job: jobListing,
      applications: formattedApps,
    });
  } catch (error) {
    console.error("Job applications fetch error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
