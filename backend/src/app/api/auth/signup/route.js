import { prisma } from "@/lib/db";
import {
  createSession,
  hashPassword,
  validEmail,
  validPassword,
} from "@/lib/auth";
import { body, checkOrigin, failure, options, response } from "@/lib/http";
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
    const user = await prisma.user.create({
      data: {
        name: data.name.trim(),
        email: data.email.trim().toLowerCase(),
        role: "STUDENT",
        passwordHash: hashPassword(data.password),
        profile: { create: {} },
      },
    });
    return createSession(user, request);
  } catch (error) {
    if (error.code === "P2002")
      return response(
        { error: "An account with this email already exists." },
        409,
        request,
      );
    return failure(error, request);
  }
}
