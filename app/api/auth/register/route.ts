import { db } from "@/lib/db";
import { apiRegisterSchema } from "@/lib/validations";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { authLimiter } from "@/lib/ratelimit";
import { headers } from "next/headers";

export async function POST(req: Request) {
  try {
    // Rate Limiting
    const ip = (await headers()).get("x-forwarded-for") || "127.0.0.1";
    const { success, limit, reset, remaining } = await authLimiter.limit(ip);
    
    if (!success) {
      return NextResponse.json(
        { message: "Too many registration attempts. Please try again later." },
        { 
          status: 429,
          headers: {
            "X-RateLimit-Limit": limit.toString(),
            "X-RateLimit-Remaining": remaining.toString(),
            "X-RateLimit-Reset": reset.toString(),
            "Retry-After": Math.ceil((reset - Date.now()) / 1000).toString(),
          }
        }
      );
    }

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
