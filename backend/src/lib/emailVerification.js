import { prisma } from "./db";
import { newToken, tokenHash } from "./auth";
import { sendVerificationLink } from "./mail";

export async function sendEmailVerification(userId, email) {
  const token = newToken();
  const record = await prisma.$transaction(async (tx) => {
    await tx.emailVerification.deleteMany({ where: { userId } });
    return tx.emailVerification.create({ data: { userId, email, tokenHash: tokenHash(token), expiresAt: new Date(Date.now() + 3600000) } });
  });
  try {
    await sendVerificationLink(email, token);
  } catch (error) {
    await prisma.emailVerification.deleteMany({ where: { id: record.id } });
    throw error;
  }
}
