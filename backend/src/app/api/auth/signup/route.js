import { prisma } from "@/lib/db";
import {
  hashPassword,
  validEmail,
  validPassword,
} from "@/lib/auth";
import { body, checkOrigin, failure, options, response } from "@/lib/http";
import { assertMailConfigured, MailConfigurationError, MailDeliveryError } from "@/lib/mail";
import { sendEmailVerification } from "@/lib/emailVerification";
export const OPTIONS = options;
export async function POST(request) {
  if (!checkOrigin(request))
    return response({ error: "Invalid origin." }, 403, request);
  const data = await body(request);
  if (
    !data ||
    typeof data.name !== "string" ||
    !data.name.trim() ||
    data.name.length > 160 ||
    !validEmail(data.email) ||
    !validPassword(data.password)
  )
    return response(
      {
        error:
          "Enter a name, valid email, and password of at least 8 characters.",
      },
      400,
      request,
    );
  try {
    assertMailConfigured();
    const user = await prisma.user.create({
      data: {
        name: data.name.trim(),
        email: data.email.trim().toLowerCase(),
        role: "STUDENT",
        passwordHash: hashPassword(data.password),
        profile: { create: {} },
      },
    });
    try { await sendEmailVerification(user.id, user.email); }
    catch (error) { await prisma.user.delete({ where: { id: user.id } }); throw error; }
    return response({ message: "Check your email to verify your account before signing in." }, 201, request);
  } catch (error) {
    if (error instanceof MailConfigurationError) return response({ error: "Email verification is unavailable. Please try again later." }, 503, request);
    if (error instanceof MailDeliveryError) return response({ error: "We could not send the verification email. Please try again later." }, 502, request);
    if (error.code === "P2002")
      return response(
        { error: "An account with this email already exists." },
        409,
        request,
      );
    return failure(error, request);
  }
}
