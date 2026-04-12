import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { jobListingSchema } from "@/lib/validations";
import { NextResponse } from "next/server";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const job = await db.jobListing.findUnique({
      where: { id },
      include: {
        employer: true,
        applications: {
          include: {
            jobSeeker: {
              include: {
                user: {
                  select: {
                    name: true,
                    email: true,
                    image: true,
                  },
                },
              },
            },
          },
          orderBy: { appliedAt: "desc" },
        },
      },
    });

    if (!job) {
      return NextResponse.json({ message: "Job not found" }, { status: 404 });
    }

    // 🛡️ Sanitize applications to avoid exposing raw resume URLs
    const sanitizedJob = {
      ...job,
      applications: job.applications.map((app: any) => ({
        ...app,
        resumeFileName: app.jobSeeker.resumeFileName,
        jobSeeker: {
          ...app.jobSeeker,
          resumeUrl: undefined // Remove raw URL
        }
      }))
    };

    return NextResponse.json(sanitizedJob);

  } catch (error) {
    console.error("Job GET error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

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
    const userId = (session.user as any).id;
    const body = await req.json();
    const validatedData = jobListingSchema.parse(body);

    const job = await db.jobListing.findUnique({
      where: { id },
      include: { employer: true },
    });

    if (!job || job.employer.userId !== userId) {
      return NextResponse.json({ message: "Job not found or unauthorized" }, { status: 404 });
    }

    const updatedJob = await db.jobListing.update({
      where: { id },
      data: {
        ...validatedData,
        deadline: validatedData.deadline ? new Date(validatedData.deadline) : null,
      } as any,
    });

    return NextResponse.json(updatedJob);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return NextResponse.json({ message: "Invalid data", errors: error.errors }, { status: 400 });
    }
    console.error("Job update error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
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
    const job = await db.jobListing.findUnique({
      where: { id },
      include: { employer: true },
    });

    if (!job || job.employer.userId !== userId) {
      return NextResponse.json({ message: "Job not found or unauthorized" }, { status: 404 });
    }

    // Soft delete
    const deletedJob = await db.jobListing.update({
      where: { id },
      data: {
        isActive: false,
        closedAt: new Date(),
      },
    });

    return NextResponse.json({ message: "Job closed successfully", job: deletedJob });
  } catch (error) {
    console.error("Job delete error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
