import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { employerProfileSchema } from "@/lib/validations";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any).role !== "EMPLOYER") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const [profile, user] = await Promise.all([
      db.employerProfile.findUnique({
        where: { userId },
      }),
      db.user.findUnique({
        where: { id: userId },
        select: { password: true },
      }),
    ]);

    const hasPassword = !!user?.password;

    if (profile) {
      const { phone, ...rest } = profile as any;
      return NextResponse.json({ ...rest, contactPhone: phone, hasPassword });
    }

    return NextResponse.json({ profile, hasPassword });

  } catch (error) {
    console.error("Employer profile GET error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any).role !== "EMPLOYER") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const body = await req.json();
    const validatedData = employerProfileSchema.parse(body);

    const profile = await db.employerProfile.update({
      where: { userId },
      data: {
        companyName: validatedData.companyName,
        companyWebsite: validatedData.companyWebsite,
        industry: validatedData.industry,
        companySize: validatedData.companySize,
        location: validatedData.location,
        description: validatedData.description,
        contactPerson: validatedData.contactPerson,
        phone: validatedData.contactPhone,
      },
    });

    return NextResponse.json(profile);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return NextResponse.json({ message: "Invalid data", errors: error.errors }, { status: 400 });
    }
    console.error("Employer profile update error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
