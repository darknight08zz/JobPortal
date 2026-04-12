import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getSignedResumeUrl } from "@/lib/cloudinary";
import { NextResponse } from "next/server";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ applicationId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { applicationId } = await params;
    const userId = (session.user as any).id;

    // Fetch application with related models to check permissions
    const application = await db.application.findUnique({
      where: { id: applicationId },
      include: {
        jobListing: {
          select: {
            employer: {
              select: { userId: true }
            }
          }
        },
        jobSeeker: {
          select: {
            userId: true,
            resumePublicId: true,
          }
        }
      }
    });

    if (!application) {
      return NextResponse.json({ message: "Application not found" }, { status: 404 });
    }

    // Authorization: User must be either the applicant or the employer for the job
    const isApplicant = application.jobSeeker.userId === userId;
    const isEmployer = application.jobListing.employer.userId === userId;

    if (!isApplicant && !isEmployer) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const publicId = application.jobSeeker.resumePublicId;

    if (!publicId) {
      return NextResponse.json({ message: "Resume not found" }, { status: 404 });
    }

    const signedUrl = getSignedResumeUrl(publicId);

    return NextResponse.json({ url: signedUrl });
  } catch (error) {
    console.error("Resume signed URL error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
