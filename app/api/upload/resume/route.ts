import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { uploadResume, deleteResume } from "@/lib/cloudinary";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any).role !== "JOB_SEEKER") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ message: "No file provided" }, { status: 400 });
    }

    // Validate type and size
    if (!["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"].includes(file.type)) {
      return NextResponse.json({ message: "Only PDF or DOC files are allowed" }, { status: 400 });
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ message: "File size must be less than 5MB" }, { status: 400 });
    }

    // Convert File to base64 for Cloudinary helper
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const fileStr = `data:${file.type};base64,${buffer.toString("base64")}`;

    // Get current profile to delete old resume if exists
    const profile = await db.jobSeekerProfile.findUnique({
      where: { userId },
      select: { resumePublicId: true },
    });

    if (profile?.resumePublicId) {
      await deleteResume(profile.resumePublicId);
    }

    const uploadResult = await uploadResume(fileStr);

    // Update profile in DB
    const updatedProfile = await db.jobSeekerProfile.update({
      where: { userId },
      data: {
        resumeUrl: uploadResult.url,
        resumePublicId: uploadResult.publicId,
        resumeFileName: file.name,
      },
    });

    return NextResponse.json({
      url: uploadResult.url,
      fileName: file.name,
    });
  } catch (error: any) {
    console.error("Resume upload API error:", error);
    return NextResponse.json({ message: error.message || "Failed to upload resume" }, { status: 500 });
  }
}
