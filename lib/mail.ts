import nodemailer from "nodemailer";
import { env } from "@/lib/env";

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: parseInt(env.SMTP_PORT),
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },
});

export async function sendEmailSafe(options: {
  to: string;
  subject: string;
  html: string;
}): Promise<void> {
  if (!env.SMTP_HOST || !env.SMTP_USER) {
    console.warn("[Email] SMTP not configured, skipping email");
    return;
  }

  try {
    await transporter.sendMail({
      from: env.SMTP_FROM,
      ...options,
    });

    console.log(`[Email] Successfully sent to ${options.to}`);
  } catch (err) {
    console.error("[Email] Failed to send to", options.to, err);
  }
}

export const emailTemplates = {
  newApplication: (seekerName: string, jobTitle: string) => ({
    subject: `New Application for ${jobTitle}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #f0f0f0; rounded: 12px;">
        <h2 style="color: #000; font-weight: 800; margin-bottom: 24px;">New Job Application</h2>
        <p style="color: #666; font-size: 16px; line-height: 1.6;">Hello,</p>
        <p style="color: #666; font-size: 16px; line-height: 1.6;">
          <strong>${seekerName}</strong> has just applied for your job listing: <strong>${jobTitle}</strong>.
        </p>
        <div style="margin-top: 32px; padding-top: 24px; border-t: 1px solid #eee;">
           <a href="${env.NEXTAUTH_URL}/employer/dashboard?tab=applications" style="background-color: #000; color: #fff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 14px;">Review Application</a>
        </div>

      </div>
    `,
  }),
  statusUpdate: (jobTitle: string, status: string, rejectionReason?: string | null) => ({
    subject: `Application Update: ${jobTitle}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #f0f0f0; rounded: 12px;">
        <h2 style="color: #000; font-weight: 800; margin-bottom: 24px;">Application Status Update</h2>
        <p style="color: #666; font-size: 16px; line-height: 1.6;">Hello,</p>
        <p style="color: #666; font-size: 16px; line-height: 1.6;">
          Your application for <strong>${jobTitle}</strong> has been updated to: <span style="font-weight: bold; color: #3b82f6;">${status}</span>.
        </p>
        ${status === "REJECTED" && rejectionReason ? `
          <div style="margin-top: 20px; padding: 16px; background-color: #fef2f2; border: 1px solid #fee2e2; border-radius: 8px;">
            <p style="color: #991b1b; font-size: 14px; margin: 0;"><strong>Employer Note:</strong> ${rejectionReason}</p>
          </div>
        ` : ""}
        <div style="margin-top: 32px; padding-top: 24px; border-t: 1px solid #eee;">
           <a href="${env.NEXTAUTH_URL}/job-seeker/dashboard?tab=applications" style="background-color: #000; color: #fff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 14px;">View Application Status</a>
        </div>

      </div>
    `,
  }),
  passwordReset: (resetUrl: string) => ({
    subject: "Reset your password",
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #f0f0f0; border-radius: 12px;">
        <h2 style="color: #000; font-weight: 800; margin-bottom: 24px;">Password Reset Request</h2>
        <p style="color: #666; font-size: 16px; line-height: 1.6;">Hello,</p>
        <p style="color: #666; font-size: 16px; line-height: 1.6;">
          We received a request to reset your password. Click the button below to proceed. This link will expire in 1 hour.
        </p>
        <div style="margin-top: 32px; padding-top: 24px; border-top: 1px solid #eee;">
           <a href="${resetUrl}" style="background-color: #000; color: #fff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 14px; display: inline-block;">Reset Password</a>
        </div>
        <p style="margin-top: 24px; color: #999; font-size: 12px;">
          If you didn't request this, you can safely ignore this email.
        </p>
      </div>
    `,
  }),
};
