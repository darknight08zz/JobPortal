import { db } from "@/lib/db";
import { apiRegisterSchema } from "@/lib/validations";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validatedData = apiRegisterSchema.parse(body);
    const { email, password, name, role } = validatedData;

    // Check if email exists
    const existingUser = await db.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { message: "An account with this email already exists." },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await db.user.create({
      data: {
        email,
        name,
        password: hashedPassword,
        role,
      },
    });

    // Create the profile based on role
    if (role === "EMPLOYER") {
      await db.employerProfile.create({
        data: {
          userId: user.id,
          companyName: `${name}'s Company`,
        },
      });
    } else {
      await db.jobSeekerProfile.create({
        data: {
          userId: user.id,
        },
      });
    }

    return NextResponse.json(
      { message: "User registered successfully", userId: user.id },
      { status: 201 }
    );
  } catch (error: any) {
    if (error.name === "ZodError") {
      return NextResponse.json(
        { message: "Invalid input data", errors: error.errors },
        { status: 400 }
      );
    }
    console.error("Registration error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
