import { db } from "@/lib/db";
import { forgotPasswordSchema } from "@/lib/validations";
import { sendEmailSafe, emailTemplates } from "@/lib/mail";
import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email } = forgotPasswordSchema.parse(body);

    const user = await db.user.findUnique({
      where: { email },
    });

    // To prevent account enumeration, we return "OK" even if user doesn't exist
    if (!user) {
      console.log(`[Forgot Password] User not found: ${email}`);
      return NextResponse.json({ message: "If this email is registered, you will receive a reset link shortly." });
    }

    // Generate token
    const rawToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex");
    const expiresAt = new Date(Date.now() + 3600000); // 1 hour from now

    // Store hashed token
    await db.passwordResetToken.create({
      data: {
        userId: user.id,
        token: hashedToken,
        expiresAt,
      },
    });

    // Send email with raw token
    const resetUrl = `${env.NEXTAUTH_URL}/reset-password?token=${rawToken}`;
    const emailData = emailTemplates.passwordReset(resetUrl);
    
    await sendEmailSafe({
      to: email,
      subject: emailData.subject,
      html: emailData.html,
    });

    // For local dev without email, log it
    if (env.SMTP_HOST === "smtp.ethereal.email") {
       console.log(`[DEV] Password Reset Link: ${resetUrl}`);
    }


    return NextResponse.json({ message: "If this email is registered, you will receive a reset link shortly." });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return NextResponse.json({ message: "Invalid email address" }, { status: 400 });
    }
    console.error("Forgot password error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
