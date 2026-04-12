import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any).role !== "EMPLOYER") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const employer = await db.employerProfile.findUnique({
      where: { userId },
    });

    if (!employer) {
      return NextResponse.json({ message: "Employer profile not found" }, { status: 404 });
    }

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = Math.min(parseInt(searchParams.get("limit") || "10"), 50);
    const skip = (page - 1) * limit;
    
    const jobId = searchParams.get("jobId");
    const status = searchParams.get("status");

    const where: any = {
      jobListing: {
        employerId: employer.id,
      },
    };

    if (jobId) {
      where.jobListingId = jobId;
    }

    if (status) {
      where.status = status;
    }

    const [total, applications] = await Promise.all([
      db.application.count({ where }),
      db.application.findMany({
        where,
        include: {
          jobListing: {
            select: { id: true, title: true }
          },
          jobSeeker: {
            include: {
              user: {
                select: { name: true, email: true, image: true }
              },
            },
          },
        },
        orderBy: { appliedAt: "desc" },
        skip,
        take: limit,
      }),
    ]);

    // Flatten for easier frontend use as requested
    const formattedApps = applications.map(app => ({
      ...app,
      jobTitle: app.jobListing.title,
      applicantName: app.jobSeeker.user.name,
      applicantEmail: app.jobSeeker.user.email,
      resumeFileName: app.jobSeeker.resumeFileName,
      coverLetter: app.coverLetter,
      appliedAt: app.appliedAt,
      status: app.status,
      rejectionReason: app.rejectionReason,
      image: app.jobSeeker.user.image,
    }));


    return NextResponse.json({
      data: formattedApps,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Employer Applications GET error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
