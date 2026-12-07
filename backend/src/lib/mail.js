import nodemailer from "nodemailer";

export async function sendResetLink(email, token) {
  const link = `${process.env.FRONTEND_ORIGIN}/reset-password?token=${encodeURIComponent(token)}`;
  if (process.env.SMTP_HOST && process.env.SMTP_FROM) {
    const transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } : undefined,
    });
    await transport.sendMail({ from: process.env.SMTP_FROM, to: email, subject: "Reset your AM Security password", text: `Open this link within one hour to reset your password:\n\n${link}\n\nIf you did not request this, you can ignore this message.` });
  } else if (process.env.NODE_ENV !== "production") {
    console.info(`Development reset link for ${email}: ${link}`);
  } else {
    throw new Error("Password reset email is not configured.");
  }
}

export async function sendVerificationLink(email, token) {
  const link = `${process.env.BACKEND_ORIGIN || "http://localhost:3001"}/api/profile/verification?token=${encodeURIComponent(token)}`;
  if (process.env.SMTP_HOST && process.env.SMTP_FROM) {
    const transport = nodemailer.createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587), secure: process.env.SMTP_SECURE === "true", auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } : undefined });
    await transport.sendMail({ from: process.env.SMTP_FROM, to: email, subject: "Verify your AM Security email", text: `Open this link within one hour to verify your email:\n\n${link}\n\nIf you did not request this, you can ignore this message.` });
  } else if (process.env.NODE_ENV !== "production") {
    console.info(`Development verification link for ${email}: ${link}`);
  } else {
    throw new Error("Verification email is not configured.");
  }
}
