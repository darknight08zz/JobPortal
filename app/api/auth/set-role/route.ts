import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { role } = await req.json();

    if (!role || (role !== "EMPLOYER" && role !== "JOB_SEEKER")) {
      return NextResponse.json({ message: "Invalid role" }, { status: 400 });
    }

    const userId = (session.user as any).id;

    // Check if user already has a role/profile
    const user = await db.user.findUnique({
      where: { id: userId },
      include: {
        employerProfile: true,
        jobSeekerProfile: true,
      },
    });

    if (user?.employerProfile || user?.jobSeekerProfile) {
      return NextResponse.json({ message: "Role already set" }, { status: 400 });
    }

    // Update user role and create profile
    await db.user.update({
      where: { id: userId },
      data: { role },
    });

    if (role === "EMPLOYER") {
      await db.employerProfile.create({
        data: {
          userId,
          companyName: `${session.user.name}'s Company`,
        },
      });
    } else {
      await db.jobSeekerProfile.create({
        data: {
          userId,
        },
      });
    }

    return NextResponse.json({ message: "Role set successfully" }, { status: 200 });
  } catch (error) {
    console.error("Set role error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
