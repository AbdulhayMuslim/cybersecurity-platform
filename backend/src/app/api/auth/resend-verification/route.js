import { prisma } from "@/lib/db";
import { validEmail } from "@/lib/auth";
import { sendEmailVerification } from "@/lib/emailVerification";
import { authRateLimited } from "@/lib/authThrottle";
import { body, checkOrigin, failure, options, response } from "@/lib/http";
import { MailConfigurationError, MailDeliveryError } from "@/lib/mail";

export const OPTIONS = options;
export async function POST(request) {
  if (!checkOrigin(request)) return response({ error: "Invalid origin." }, 403, request);
  try {
    const data = await body(request);
    if (!validEmail(data?.email)) return response({ error: "Enter a valid email." }, 400, request);
    const email = data.email.trim().toLowerCase();
    if (await authRateLimited(request, "verification", email, { ip: 30, email: 5 }, 3600)) return response({ error: "Too many requests. Try again later." }, 429, request);
    const user = await prisma.user.findUnique({ where: { email } });
    if (user && !user.emailVerifiedAt && user.status === "ACTIVE") await sendEmailVerification(user.id, email);
    return response({ message: "If this account needs verification, a new link has been sent." }, 200, request);
  } catch (error) {
    if (error instanceof MailConfigurationError || error instanceof MailDeliveryError) return response({ error: "Email delivery is unavailable. Please try again later." }, 503, request);
    return failure(error, request);
  }
}
