import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { applicationStatusUpdateSchema } from "@/lib/validations";
import { NextResponse } from "next/server";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string; appId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any).role !== "EMPLOYER") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id, appId } = await params;
    const userId = (session.user as any).id;
    const body = await req.json();
    const { status, rejectionReason } = applicationStatusUpdateSchema.parse(body);

    // Verify job belongs to this employer
    const job = await db.jobListing.findUnique({
      where: { id },
      include: { employer: true },
    });

    if (!job || job.employer.userId !== userId) {
      return NextResponse.json({ message: "Job not found or unauthorized" }, { status: 401 });
    }

    // Update application
    const application = await db.application.update({
      where: { id: appId },
      data: {
        status,
        rejectionReason: status === "REJECTED" ? rejectionReason : null,
      },
      include: {
        jobSeeker: {
          include: { user: true }
        },
        jobListing: true
      }
    });

    // Create notification for job seeker
    await db.notification.create({
      data: {
        userId: application.jobSeeker.userId,
        type: "APPLICATION_STATUS_CHANGE",
        title: "Application Status Updated",
        message: `Your application for "${application.jobListing.title}" has been moved to ${status.toLowerCase()}.`,
        relatedEntityId: application.id,
      },
    });

    return NextResponse.json(application);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return NextResponse.json({ message: "Invalid data", errors: error.errors }, { status: 400 });
    }
    console.error("Application status update error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
