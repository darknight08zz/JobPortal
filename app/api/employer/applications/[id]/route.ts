import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { NextResponse } from "next/server";
import { sendEmailSafe } from "@/lib/mail";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== "EMPLOYER") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const { status, rejectionReason } = body;

    const employer = await db.employerProfile.findUnique({
      where: { userId: (session.user as any).id },
    });

    if (!employer) {
      return NextResponse.json({ message: "Employer profile not found" }, { status: 404 });
    }

    // Verify ownership: Application -> Job -> Employer
    const application = await db.application.findUnique({
      where: { id },
      include: {
        jobListing: true,
        jobSeeker: {
          include: {
            user: {
              select: { email: true, name: true }
            }
          }
        }
      },
    });

    if (!application || application.jobListing.employerId !== employer.id) {
      return NextResponse.json({ message: "Unauthorized or application not found" }, { status: 403 });
    }

    // Update Application
    const updatedApplication = await db.application.update({
      where: { id },
      data: {
        status,
        rejectionReason: status === "REJECTED" ? rejectionReason : null,
        statusUpdatedAt: new Date(),
      },
    });

    // Create Notification for Job Seeker
    const seekerUserId = application.jobSeeker.userId;
    const statusText = status.charAt(0) + status.slice(1).toLowerCase();
    
    await db.notification.create({
      data: {
        userId: seekerUserId,
        type: "APPLICATION_UPDATE",
        title: `Application Status Updated: ${application.jobListing.title}`,
        message: `Your application status for "${application.jobListing.title}" has been updated to ${statusText}.${status === "REJECTED" && rejectionReason ? ` Reason: ${rejectionReason}` : ""}`,
      },
    });

    // Send Email to Job Seeker
    const emailTo = application.jobSeeker.user.email;
    if (emailTo) {
      const emailHtml = `
        <div style="font-family: sans-serif; padding: 20px; color: #333;">
          <h2 style="color: #000;">Application Update</h2>
          <p>Hi ${application.jobSeeker.user.name || "there"},</p>
          <p>The application status for your application as <strong>${application.jobListing.title}</strong> has been updated.</p>
          <div style="background: #f4f4f4; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0;"><strong>New Status:</strong> ${statusText}</p>
            ${status === "REJECTED" && rejectionReason ? `<p style="margin: 10px 0 0 0;"><strong>Feedback:</strong> ${rejectionReason}</p>` : ""}
          </div>
          <p>You can view more details on your dashboard.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
          <p style="font-size: 12px; color: #777;">This is an automated notification from JobPortal.</p>
        </div>
      `;

      await sendEmailSafe({
        to: emailTo,
        subject: `Update: Applying for ${application.jobListing.title}`,
        html: emailHtml,
      });
    }

    return NextResponse.json(updatedApplication);
  } catch (error) {
    console.error("Status update error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
