import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = Math.min(parseInt(searchParams.get("limit") || "10"), 50);
    const skip = (page - 1) * limit;

    const [total, notifications] = await Promise.all([
      db.notification.count({ where: { userId: (session.user as any).id } }),
      db.notification.findMany({
        where: { userId: (session.user as any).id },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      })
    ]);

    return NextResponse.json({
      data: notifications,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error("Notifications GET error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
