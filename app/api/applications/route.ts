import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { applicationSchema } from "@/lib/validations";
import { NextResponse } from "next/server";
import { sendEmail, emailTemplates } from "@/lib/mail";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any).role !== "JOB_SEEKER") {
      return NextResponse.json({ message: "Unauthorized. Only job seekers can apply." }, { status: 401 });
    }

    const body = await req.json();
    const { jobId, coverLetter, applicantName, applicantEmail } = applicationSchema.parse(body);

    const userId = (session.user as any).id;
    
    // Update user name if it was empty and a name was provided
    if (applicantName && !session.user?.name) {
      await db.user.update({
        where: { id: userId },
        data: { name: applicantName },
      });
    }

    const seeker = await db.jobSeekerProfile.findUnique({
      where: { userId },
    });

    if (!seeker) {
      return NextResponse.json({ message: "Job seeker profile not found. Please complete your profile first." }, { status: 404 });
    }

    // Check if job exists
    const job = await db.jobListing.findUnique({
      where: { id: jobId },
      include: {
        employer: {
          include: {
            user: true,
          }
        },
      }
    });

    if (!job) {
      return NextResponse.json({ message: "Job listing not found." }, { status: 404 });
    }

    // Check if already applied
    const existingApplication = await db.application.findFirst({
      where: {
        jobListingId: jobId,
        jobSeekerId: seeker.id,
      },
    });

    if (existingApplication) {
      return NextResponse.json({ message: "You have already applied for this job." }, { status: 400 });
    }

    // Create application
    const application = await db.application.create({
      data: {
        jobListingId: jobId,
        jobSeekerId: seeker.id,
        coverLetter,
        status: "APPLIED",
      },
    });

    const displayerName = applicantName || session.user?.name || "A candidate";

    // Create notification for employer
    await db.notification.create({
      data: {
        userId: job.employer.userId,
        type: "NEW_APPLICATION",
        title: "New Job Application",
        message: `${displayerName} applied for your job: ${job.title}`,
        relatedEntityId: application.id,
      },
    });

    // Send email to employer
    const emailData = emailTemplates.newApplication(displayerName, job.title);
    sendEmail({
      to: job.employer.user.email!,
      ...emailData
    });

    return NextResponse.json(application, { status: 201 });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return NextResponse.json(
        { message: "Invalid application data", errors: error.errors },
        { status: 400 }
      );
    }
    console.error("Application submission error:", error);
    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 }
    );
  }
}
