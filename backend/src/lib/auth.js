import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { prisma } from "./db";
import { NextResponse } from "next/server";
import { response } from "./http";

export const cookieName = "am_security_session";
const hash = (value) => createHash("sha256").update(value).digest("hex");
export const newToken = () => randomBytes(32).toString("base64url");
export const tokenHash = hash;

export function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}

export function verifyPassword(password, stored) {
  if (!stored || !stored.includes(":")) return false;
  const [salt, digest] = stored.split(":");
  const actual = scryptSync(password, salt, 64);
  const expected = Buffer.from(digest, "hex");
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export async function currentUser(request) {
  const token = request.cookies.get(cookieName)?.value;
  if (!token) return null;
  const session = await prisma.session.findUnique({ where: { tokenHash: hash(token) }, include: { user: true } });
  return session?.expiresAt > new Date() && session.user.status === "ACTIVE" && session.user.emailVerifiedAt ? session.user : null;
}

export async function requireUser(request, role) {
  const user = await currentUser(request);
  if (!user) return { error: response({ error: "Sign in required." }, 401, request) };
  if (role && user.role !== role && !(role === "ADMIN" && user.role === "SUPER_ADMIN")) return { error: response({ error: "Access denied." }, 403, request) };
  return { user };
}

export async function createSession(user, request, redirectTo) {
  const token = newToken();
  await prisma.session.create({ data: { tokenHash: hash(token), userId: user.id, expiresAt: new Date(Date.now() + 7 * 86400000) } });
  const result = redirectTo ? NextResponse.redirect(redirectTo) : response({ user: publicUser(user) }, 200, request);
  result.cookies.set(cookieName, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 7 * 86400 });
  return result;
}

export function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, pendingEmail: user.pendingEmail, emailVerifiedAt: user.emailVerifiedAt, role: user.role, status: user.status, avatarUrl: user.avatarUrl };
}

export function validEmail(email) { return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 320; }
export function validPassword(password) { return typeof password === "string" && password.length >= 8 && password.length <= 128; }
