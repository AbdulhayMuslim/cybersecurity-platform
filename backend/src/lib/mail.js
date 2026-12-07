import nodemailer from "nodemailer";

export class MailConfigurationError extends Error {}
export class MailDeliveryError extends Error {}

function mailTransport() {
  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASSWORD, SMTP_FROM } = process.env;
  const port = Number(SMTP_PORT || 587);
  if (!SMTP_HOST || !SMTP_FROM || !Number.isInteger(port) || port < 1 || port > 65535 || Boolean(SMTP_USER) !== Boolean(SMTP_PASSWORD)) {
    throw new MailConfigurationError("Email delivery is not configured. Add valid SMTP settings to backend/.env and restart the backend.");
  }
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: SMTP_SECURE === "true",
    auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASSWORD } : undefined,
  });
}

export function assertMailConfigured() { mailTransport().close(); }

async function deliver(to, subject, text) {
  const transport = mailTransport();
  try {
    const result = await transport.sendMail({ from: process.env.SMTP_FROM, to, subject, text });
    if (!result.accepted?.some((address) => address.toLowerCase() === to.toLowerCase())) {
      throw new MailDeliveryError("SMTP server did not accept the recipient.");
    }
  } catch (error) {
    if (error instanceof MailDeliveryError) throw error;
    console.error("SMTP delivery failed:", error.code || error.name || "unknown error");
    throw new MailDeliveryError("The email server could not deliver the message. Please try again later.");
  } finally {
    transport.close();
  }
}

export async function sendResetLink(email, token) {
  const link = `${process.env.FRONTEND_ORIGIN}/reset-password?token=${encodeURIComponent(token)}`;
  await deliver(email, "Reset your AM Security password", `Open this link within one hour to reset your password:\n\n${link}\n\nIf you did not request this, you can ignore this message.`);
}

export async function sendVerificationLink(email, token) {
  const link = `${process.env.BACKEND_ORIGIN || "http://localhost:3001"}/api/profile/verification?token=${encodeURIComponent(token)}`;
  await deliver(email, "Verify your AM Security email", `Open this link within one hour to verify your email:\n\n${link}\n\nIf you did not request this, you can ignore this message.`);
}
