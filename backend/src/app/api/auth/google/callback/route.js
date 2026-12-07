import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { oauthCookie, redirectUri, verifyGoogleToken } from "@/lib/google";

const fail = (reason) => NextResponse.redirect(`${process.env.FRONTEND_ORIGIN}/login?error=${encodeURIComponent(reason)}`);
export async function GET(request) {
  try {
    const saved = request.cookies.get(oauthCookie)?.value;
    const separator = saved?.indexOf(".") ?? -1;
    const state = saved?.slice(0, separator), nonce = saved?.slice(separator + 1);
    if (!state || state !== request.nextUrl.searchParams.get("state") || !nonce || !request.nextUrl.searchParams.get("code")) return fail("Google sign-in could not be verified.");
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ code: request.nextUrl.searchParams.get("code"), client_id: process.env.GOOGLE_CLIENT_ID, client_secret: process.env.GOOGLE_CLIENT_SECRET, redirect_uri: redirectUri(request), grant_type: "authorization_code" }) });
    if (!tokenResponse.ok) return fail("Google sign-in failed.");
    const tokens = await tokenResponse.json();
    const claims = await verifyGoogleToken(tokens.id_token, nonce);
    const email = claims.email.toLowerCase();
    let user = await prisma.user.findUnique({ where: { googleSub: claims.sub } });
    if (!user) {
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) return fail("Sign in with your password for this account.");
      user = await prisma.user.create({ data: { email, name: claims.name || email.split("@")[0], googleSub: claims.sub, profile: { create: {} } } });
    }
    if (user.status !== "ACTIVE") return fail("This account is suspended.");
    const result = await createSession(user, request, `${process.env.FRONTEND_ORIGIN}/dashboard`);
    result.cookies.set(oauthCookie, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/api/auth/google", maxAge: 0 });
    return result;
  } catch (error) { console.error(error); return fail("Google sign-in failed."); }
}
