import { db } from "@/lib/db";
import { Prisma } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { applicationSchema } from "@/lib/validations";
import { NextResponse } from "next/server";
import { sendEmailSafe, emailTemplates } from "@/lib/mail";
import { apiLimiter } from "@/lib/ratelimit";
import { headers } from "next/headers";

export async function POST(req: Request) {
  try {
    // Rate Limiting
    const ip = (await headers()).get("x-forwarded-for") || "127.0.0.1";
    const { success, limit, reset, remaining } = await apiLimiter.limit(ip);
    
    if (!success) {
      return NextResponse.json(
        { message: "Too many application attempts. Please try again later." },
        { 
          status: 429,
          headers: {
            "X-RateLimit-Limit": limit.toString(),
            "X-RateLimit-Remaining": remaining.toString(),
            "X-RateLimit-Reset": reset.toString(),
            "Retry-After": Math.ceil((reset - Date.now()) / 1000).toString(),
          }
        }
      );
    }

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

    let application;
    try {
      // Create application
      application = await db.application.create({
        data: {
          jobListingId: jobId,
          jobSeekerId: seeker.id,
          coverLetter,
          status: "APPLIED",
        },
      });
    } catch (error: any) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === "P2002") {
          return NextResponse.json(
            { message: "You have already applied for this job." },
            { status: 409 }
          );
        }
      }
      throw error;
    }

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
    sendEmailSafe({
      to: job.employer.user.email!,
      ...emailData,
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

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any).role !== "JOB_SEEKER") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const seeker = await db.jobSeekerProfile.findUnique({
      where: { userId },
    });

    if (!seeker) {
      return NextResponse.json({ data: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 0 } });
    }

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = Math.min(parseInt(searchParams.get("limit") || "10"), 50);
    const skip = (page - 1) * limit;
    const status = searchParams.get("status");

    const where: any = { jobSeekerId: seeker.id };
    if (status) {
      where.status = status;
    }

    const [total, applications] = await Promise.all([
      db.application.count({ where }),
      db.application.findMany({
        where,
        include: {
          jobListing: {
            include: {
              employer: true,
            },
          },
        },
        orderBy: { appliedAt: "desc" },
        skip,
        take: limit,
      }),
    ]);

    return NextResponse.json({
      data: applications,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Applications GET error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
