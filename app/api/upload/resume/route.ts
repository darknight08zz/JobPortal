import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { uploadResume, deleteCloudinaryFile, getSignedResumeUrl } from "@/lib/cloudinary";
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
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Set buffer once for multiple checks
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);

    // 🛡️ ENFORCE SIZE LIMIT (Server-Side)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "File too large" }, { status: 413 });
    }

    // 🛡️ MAGIC BYTE VERIFICATION (Anti-Spoofing)
    // PDF magic bytes: %PDF = [0x25, 0x50, 0x44, 0x46]
    // Word/ZIP (DOCX): PK.. = [0x50, 0x4B, 0x03, 0x04]
    // Word (Legacy DOC): [0xD0, 0xCF, 0x11, 0xE0]
    const isPDF = bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46;
    const isDOCX = bytes[0] === 0x50 && bytes[1] === 0x4B && bytes[2] === 0x03 && bytes[3] === 0x04;
    const isDOC = bytes[0] === 0xD0 && bytes[1] === 0xCF && bytes[2] === 0x11 && bytes[3] === 0xE0;

    if (!isPDF && !isDOCX && !isDOC) {
      return NextResponse.json({ error: "Invalid file type" }, { status: 400 });
    }

    // Convert Buffer for Cloudinary helper
    const bufferData = Buffer.from(buffer);
    const fileStr = `data:${file.type};base64,${bufferData.toString("base64")}`;

    // Get current profile to delete old resume if exists
    const profile = await db.jobSeekerProfile.findUnique({
      where: { userId },
      select: { resumePublicId: true },
    });

    if (profile?.resumePublicId) {
      try {
        await deleteCloudinaryFile(profile.resumePublicId);
      } catch (err) {
        console.warn("[Cloudinary] Failed to delete old resume:", err);
      }
    }

    const uploadResult = await uploadResume(fileStr);

    // Update profile in DB
    await db.jobSeekerProfile.update({
      where: { userId },
      data: {
        resumeUrl: uploadResult.url,
        resumePublicId: uploadResult.publicId,
        resumeFileName: file.name,
      },
    });

    const signedUrl = getSignedResumeUrl(uploadResult.publicId);

    return NextResponse.json({
      url: signedUrl,
      fileName: file.name,
    });

  } catch (error: any) {
    console.error("Resume upload API error:", error);
    return NextResponse.json({ message: error.message || "Failed to upload resume" }, { status: 500 });
  }
}
