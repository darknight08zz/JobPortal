import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;

    const user = await db.user.findUnique({
      where: { id: userId },
      include: {
        employerProfile: true,
        jobSeekerProfile: true,
      },
    });

    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    const hasProfile = !!(user.employerProfile || user.jobSeekerProfile);

    return NextResponse.json({
      hasProfile,
      role: user.role,
    });
  } catch (error) {
    console.error("Profile check error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
