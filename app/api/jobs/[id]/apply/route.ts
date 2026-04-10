import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { applicationSchema } from "@/lib/validations";
import { NextResponse } from "next/server";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any).role !== "JOB_SEEKER") {
      return NextResponse.json({ message: "Only job seekers can apply" }, { status: 401 });
    }

    const { id: jobListingId } = await params;
    const { coverLetter } = applicationSchema.parse(await req.json());

    const seeker = await db.jobSeekerProfile.findUnique({
      where: { userId: (session.user as any).id },
    });

    if (!seeker) {
      return NextResponse.json({ message: "Seeker profile not found" }, { status: 404 });
    }

    // Check if already applied
    const existingApplication = await db.application.findFirst({
      where: {
        jobListingId,
        jobSeekerId: seeker.id,
      },
    });

    if (existingApplication) {
      return NextResponse.json({ message: "You have already applied for this job" }, { status: 400 });
    }

    const application = await db.application.create({
      data: {
        jobListingId,
        jobSeekerId: seeker.id,
        coverLetter,
      },
    });

    return NextResponse.json(application, { status: 201 });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return NextResponse.json(
        { message: "Invalid evaluation data", errors: error.errors },
        { status: 400 }
      );
    }
    console.error("Application error:", error);
    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 }
    );
  }
}
