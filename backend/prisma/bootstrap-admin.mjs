import { randomBytes, scryptSync } from "node:crypto";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const role = process.argv[2] === "super-admin" ? "SUPER_ADMIN" : process.argv[2] === "admin" ? "ADMIN" : null;
const prefix = role === "SUPER_ADMIN" ? "SUPER_ADMIN" : "ADMIN";

try {
  if (!role) throw new Error("Choose admin or super-admin.");
  const email = process.env[`${prefix}_EMAIL`]?.trim().toLowerCase();
  const password = process.env[`${prefix}_PASSWORD`];
  if (!email || !password) throw new Error(`Set ${prefix}_EMAIL and ${prefix}_PASSWORD in backend/.env first.`);
  if (await prisma.user.findUnique({ where: { email } })) throw new Error("An account already uses this email.");
  const salt = randomBytes(16).toString("hex");
  await prisma.user.create({ data: {
    email,
    name: process.env[`${prefix}_NAME`] || (role === "ADMIN" ? "AM Security Admin" : "AM Security Super Admin"),
    role,
    emailVerifiedAt: role === "SUPER_ADMIN" ? new Date() : null,
    passwordHash: `${salt}:${scryptSync(password, salt, 64).toString("hex")}`,
  } });
  console.info(`${role} account created.`);
} finally {
  await prisma.$disconnect();
}
