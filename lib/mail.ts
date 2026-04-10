import nodemailer from "nodemailer";

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.ethereal.email",
  port: parseInt(process.env.SMTP_PORT || "587"),
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendEmail({ to, subject, html }: EmailOptions) {
  // Return early if no SMTP config is provided (outside of testing defaults)
  if (!process.env.SMTP_USER && process.env.NODE_ENV === "production") {
    console.warn("Email requested but SMTP_USER not configured.");
    return;
  }

  try {
    const info = await transporter.sendMail({
      from: `"JobPortal Notifications" <${process.env.SMTP_FROM || "no-reply@jobportal.com"}>`,
      to,
      subject,
      html,
    });

    console.log("Email sent: %s", info.messageId);
    
    // For ethereal.email testing
    if (process.env.SMTP_HOST?.includes("ethereal")) {
       console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
    }
  } catch (error) {
    console.error("Email send error:", error);
    // We don't throw here to avoid failing the main request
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
           <a href="${process.env.NEXTAUTH_URL}/employer/dashboard?tab=applications" style="background-color: #000; color: #fff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 14px;">Review Application</a>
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
           <a href="${process.env.NEXTAUTH_URL}/job-seeker/dashboard?tab=applications" style="background-color: #000; color: #fff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 14px;">View Application Status</a>
        </div>
      </div>
    `,
  }),
};
