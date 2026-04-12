import { db } from "@/lib/db";
import { resetPasswordSchema } from "@/lib/validations";
import { NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { password, token: rawToken } = resetPasswordSchema.parse(body);

    // Hash the raw token to compare with DB
    const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex");

    const tokenRecord = await db.passwordResetToken.findUnique({
      where: { token: hashedToken },
    });

    if (!tokenRecord || tokenRecord.used || tokenRecord.expiresAt < new Date()) {
      return NextResponse.json({ message: "Invalid or expired token" }, { status: 400 });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Update user password and increment session version (global logout)
    // This ensures all existing sessions are invalidated when password changes
    await db.$transaction([
      db.user.update({
        where: { id: tokenRecord.userId },
        data: { 
          password: hashedPassword,
          sessionVersion: { increment: 1 } 
        },
      }),
      db.passwordResetToken.update({
        where: { id: tokenRecord.id },
        data: { used: true },
      })
    ]);

    return NextResponse.json({ message: "Password reset successfully. You can now log in." });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return NextResponse.json({ message: "Passwords do not match or token is missing" }, { status: 400 });
    }
    console.error("Reset password error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
