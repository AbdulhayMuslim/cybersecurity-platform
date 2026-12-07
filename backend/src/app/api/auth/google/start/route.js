import { newToken } from "@/lib/auth";
import { oauthCookie, redirectUri } from "@/lib/google";
import { failure, options, response } from "@/lib/http";
export const OPTIONS = options;
export async function GET(request) {
  try {
    if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) return response({ error: "Google sign-in is not configured yet." }, 503, request);
    const state = newToken(), nonce = newToken();
    const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    url.search = new URLSearchParams({ client_id: process.env.GOOGLE_CLIENT_ID, redirect_uri: redirectUri(request), response_type: "code", scope: "openid email profile", state, nonce }).toString();
    const result = response({ url: url.toString() }, 200, request);
    result.cookies.set(oauthCookie, `${state}.${nonce}`, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/api/auth/google", maxAge: 600 });
    return result;
  } catch (error) { return failure(error, request); }
}
