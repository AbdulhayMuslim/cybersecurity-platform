import { requireUser } from "@/lib/auth";
import { catalogVersion } from "@/lib/catalogVersion";
import { failure, options, response } from "@/lib/http";

export const OPTIONS = options;

export async function GET(request) {
  try {
    const auth = await requireUser(request, "STUDENT");
    if (auth.error) return auth.error;
    return response({ version: await catalogVersion() }, 200, request);
  } catch (error) { return failure(error, request); }
}
