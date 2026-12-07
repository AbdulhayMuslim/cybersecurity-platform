import { createPublicKey, verify } from "node:crypto";

export const oauthCookie = "am_google_oauth";
export const redirectUri = (request) => `${process.env.BACKEND_ORIGIN || request.nextUrl.origin}/api/auth/google/callback`;

export async function verifyGoogleToken(token, nonce) {
  const parts = token?.split(".");
  if (parts?.length !== 3) throw new Error("Invalid Google token.");
  const header = JSON.parse(Buffer.from(parts[0], "base64url").toString());
  const claims = JSON.parse(Buffer.from(parts[1], "base64url").toString());
  if (header.alg !== "RS256" || !header.kid) throw new Error("Invalid Google token header.");
  const keysResponse = await fetch("https://www.googleapis.com/oauth2/v3/certs", { cache: "no-store" });
  if (!keysResponse.ok) throw new Error("Could not verify Google sign-in.");
  const { keys } = await keysResponse.json();
  const key = keys.find((item) => item.kid === header.kid && item.kty === "RSA");
  if (!key || !verify("RSA-SHA256", Buffer.from(`${parts[0]}.${parts[1]}`), createPublicKey({ key, format: "jwk" }), Buffer.from(parts[2], "base64url"))) throw new Error("Invalid Google signature.");
  if (!["accounts.google.com", "https://accounts.google.com"].includes(claims.iss) || claims.aud !== process.env.GOOGLE_CLIENT_ID || claims.exp <= Date.now() / 1000 || claims.nonce !== nonce || claims.email_verified !== true || !claims.email || !claims.sub) throw new Error("Invalid Google identity.");
  return claims;
}
