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

    const userId = (session.user as any).id;

    // Increment sessionVersion to invalidate all existing JWT tokens
    await db.user.update({
      where: { id: userId },
      data: {
        sessionVersion: {
          increment: 1,
        },
      },
    });

    return NextResponse.json({ message: "Logged out from all devices successfully" });
  } catch (error: any) {
    console.error("Logout everywhere error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
