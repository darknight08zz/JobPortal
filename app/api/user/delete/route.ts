import { db } from "@/lib/db";
import { authOptions } from "@/lib/auth";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { deleteCloudinaryFile } from "@/lib/cloudinary";
import { deleteAccountSchema } from "@/lib/validations";

export async function DELETE(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { password, confirmDelete } = deleteAccountSchema.parse(body);

    const user = await db.user.findUnique({
      where: { id: (session.user as any).id },
      include: {
        jobSeekerProfile: true,
        employerProfile: true,
      },
    });

    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    // 🛡️ Security Check: Validate password for credentials users
    if (user.password) {
      if (!password) {
        return NextResponse.json({ message: "Password is required" }, { status: 400 });
      }
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return NextResponse.json({ message: "Incorrect password" }, { status: 400 });
      }
    }

    // 🛡️ Extra Confirmation: Check "DELETE" string
    if (confirmDelete !== "DELETE") {
      return NextResponse.json({ message: "Confirmation text mismatch" }, { status: 400 });
    }

    console.log(`[Delete Account] Starting deletion for user: ${user.id} (${user.email})`);

    // 1. Cloudinary Cleanup (Job Seekers)
    if (user.jobSeekerProfile?.resumePublicId) {
      try {
        await deleteCloudinaryFile(user.jobSeekerProfile.resumePublicId);
        console.log(`[Delete Account] Deleted Cloudinary resume: ${user.jobSeekerProfile.resumePublicId}`);
      } catch (error) {
        console.error("[Delete Account] Failed to delete Cloudinary file:", error);
        // We continue anyway to ensure the user is deleted
      }
    }

    // 2. Employer Cleanup (Mark jobs as inactive before deletion)
    if (user.employerProfile) {
      await db.jobListing.updateMany({
        where: { employerId: user.employerProfile.id },
        data: { isActive: false },
      });
      console.log(`[Delete Account] Deactivated job listings for employer: ${user.employerProfile.id}`);
    }

    // 3. Final Deletion (Cascades to Profiles, Applications, Notifications, Tokens)
    await db.user.delete({
      where: { id: user.id },
    });

    console.log(`[Delete Account] Successfully deleted user: ${user.id}`);

    return NextResponse.json({ message: "Account deleted successfully" });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return NextResponse.json({ message: error.errors[0].message }, { status: 400 });
    }
    console.error("Account deletion error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
