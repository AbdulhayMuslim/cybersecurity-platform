import { publicUser, requireUser } from "@/lib/auth";
import { failure, options, response } from "@/lib/http";
export const OPTIONS = options;
export async function GET(request) {
  try { const auth = await requireUser(request); return auth.error ?? response({ user: publicUser(auth.user) }, 200, request); }
  catch (error) { return failure(error, request); }
}
