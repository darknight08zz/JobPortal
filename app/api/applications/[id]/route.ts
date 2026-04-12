import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { applicationStatusUpdateSchema } from "@/lib/validations";
import { NextResponse } from "next/server";
import { sendEmailSafe, emailTemplates } from "@/lib/mail";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any).role !== "EMPLOYER") {
      return NextResponse.json({ message: "Unauthorized. Only employers can update application status." }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const { status, rejectionReason } = applicationStatusUpdateSchema.parse(body);

    const application = await db.application.findUnique({
      where: { id },
      include: {
        jobListing: {
          include: {
            employer: true,
          },
        },
        jobSeeker: {
          include: {
             user: true
          }
        }
      },
    });

    if (!application) {
      return NextResponse.json({ message: "Application not found" }, { status: 404 });
    }

    // Ensure this employer owns the job
    if (application.jobListing.employer.userId !== (session.user as any).id) {
      return NextResponse.json({ message: "Unauthorized. You do not own this job listing." }, { status: 403 });
    }

    const updatedApplication = await db.application.update({
      where: { id },
      data: {
        status,
        rejectionReason: status === "REJECTED" ? rejectionReason : null,
      },
    });

    // Create notification for job seeker
    const getNotificationContent = (status: string, jobTitle: string) => {
      switch (status) {
        case "REVIEWED":
          return { title: `${jobTitle} — Your application is being reviewed`, message: `Great news! Your application is now being reviewed by the employer.` };
        case "SHORTLISTED":
          return { title: `${jobTitle} — Great news! You've been shortlisted`, message: `The employer has shortlisted you for the next steps.` };
        case "REJECTED":
          return { title: `${jobTitle} — Application update`, message: `Your application status has been updated. ${rejectionReason ? `Note: ${rejectionReason}` : ""}` };
        case "ACCEPTED":
          return { title: `${jobTitle} — Congratulations! You've been accepted`, message: `You have been accepted for this position! Check your email for further instructions.` };
        default:
          return { title: "Application Update", message: `Your application for ${jobTitle} is now ${status.toLowerCase()}.` };
      }
    };

    const content = getNotificationContent(status, application.jobListing.title);

    await db.notification.create({
      data: {
        userId: application.jobSeeker.userId,
        type: "APPLICATION_STATUS_UPDATE",
        title: content.title,
        message: content.message,
        relatedEntityId: application.id,
      },
    });

    // Send email to job seeker
    const emailData = emailTemplates.statusUpdate(application.jobListing.title, status, rejectionReason);
    sendEmailSafe({
      to: application.jobSeeker.user.email!,
      ...emailData,
    });

    return NextResponse.json(updatedApplication);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return NextResponse.json({ message: "Invalid status data", errors: error.errors }, { status: 400 });
    }
    console.error("Application status update error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
