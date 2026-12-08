import nodemailer from "nodemailer";

interface ConfirmationEmailParams {
  to: string;
  participantName: string;
  eventName: string;
  eventDate: Date;
  startTime: string;
  endTime: string;
  venue: string | null;
  mode: string;
  ticketName: string;
  registrationCode: string;
  organizationName: string;
}

export async function sendRegistrationConfirmationEmail(
  params: ConfirmationEmailParams
): Promise<{ sent: boolean; previewUrl?: string }> {
  try {
    let transporter;
    let isEthereal = false;

    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
    } else {
      // Fallback to Nodemailer Ethereal sandbox when SMTP env vars are not configured
      const testAccount = await nodemailer.createTestAccount();
      isEthereal = true;
      transporter = nodemailer.createTransport({
        host: "smtp.ethereal.email",
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
    }

    const formattedDate = new Date(params.eventDate).toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || `"${params.organizationName}" <noreply@eventhub.local>`,
      to: params.to,
      subject: `Registration Confirmed: ${params.eventName} (${params.registrationCode})`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #0f172a;">
          <h2 style="color: #4f46e5;">You're registered for ${params.eventName}!</h2>
          <p>Hi ${params.participantName},</p>
          <p>Your free registration has been confirmed by <strong>${params.organizationName}</strong>.</p>
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin: 20px 0;">
            <p style="margin: 4px 0;"><strong>Registration ID:</strong> ${params.registrationCode}</p>
            <p style="margin: 4px 0;"><strong>Ticket Category:</strong> ${params.ticketName} (Free)</p>
            <p style="margin: 4px 0;"><strong>Date:</strong> ${formattedDate}</p>
            <p style="margin: 4px 0;"><strong>Time:</strong> ${params.startTime} – ${params.endTime}</p>
            <p style="margin: 4px 0;"><strong>Mode:</strong> ${params.mode}${params.venue ? ` • ${params.venue}` : ""}</p>
          </div>
          <p style="font-size: 13px; color: #64748b;">Please keep your Registration ID handy for check-in.</p>
        </div>
      `,
    });

    const previewUrl = isEthereal ? nodemailer.getTestMessageUrl(info) || undefined : undefined;
    if (previewUrl) {
      console.log("Ethereal confirmation email preview:", previewUrl);
    }

    return { sent: true, previewUrl };
  } catch (err) {
    console.error("Email send error (non-blocking):", err);
    return { sent: false };
  }
}
