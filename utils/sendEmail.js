import nodemailer from "nodemailer";

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

export const sendEmail = async ({ to, subject, html }) => {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn("Email not configured — skipping send to:", to);
    return null;
  }

  const transporter = createTransporter();

  const info = await transporter.sendMail({
    from: `"Softwraith" <${process.env.FROM_EMAIL || process.env.SMTP_USER}>`,
    to,
    subject,
    html,
  });

  return info;
};

export const passwordResetEmail = (name, resetUrl) => ({
  subject: "Softwraith — Password Reset Request",
  html: `
    <div style="font-family: 'Inter', Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px; background: #f9fafb; border-radius: 12px;">
      <h2 style="color: #111827; margin: 0 0 12px;">Password Reset</h2>
      <p style="color: #4b5563; line-height: 1.6;">Hi ${name},</p>
      <p style="color: #4b5563; line-height: 1.6;">We received a request to reset your password. Click the button below to proceed:</p>
      <a href="${resetUrl}" style="display: inline-block; margin: 24px 0; padding: 12px 28px; background: #111827; color: #fff; text-decoration: none; border-radius: 8px; font-weight: 600;">Reset Password</a>
      <p style="color: #6b7280; font-size: 14px;">This link expires in 1 hour. If you didn't request this, please ignore this email.</p>
      <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;" />
      <p style="color: #9ca3af; font-size: 12px;">Softwraith Solutions Pvt Ltd</p>
    </div>
  `,
});

export const contactConfirmationEmail = (name) => ({
  subject: "Softwraith — We received your message",
  html: `
    <div style="font-family: 'Inter', Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px; background: #f9fafb; border-radius: 12px;">
      <h2 style="color: #111827; margin: 0 0 12px;">Thanks for reaching out!</h2>
      <p style="color: #4b5563; line-height: 1.6;">Hi ${name},</p>
      <p style="color: #4b5563; line-height: 1.6;">We've received your message and will get back to you within 24–48 hours.</p>
      <p style="color: #4b5563; line-height: 1.6;">In the meantime, feel free to explore our <a href="${process.env.CLIENT_URL || 'https://softwraith.com'}/training" style="color: #2563eb;">training programs</a> and <a href="${process.env.CLIENT_URL || 'https://softwraith.com'}/services" style="color: #2563eb;">services</a>.</p>
      <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;" />
      <p style="color: #9ca3af; font-size: 12px;">Softwraith Solutions Pvt Ltd</p>
    </div>
  `,
});
