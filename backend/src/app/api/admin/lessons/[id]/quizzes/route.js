import { requireUser } from "@/lib/auth";
import { replaceLessonQuizzes } from "@/lib/records";
import { body, checkOrigin, failure, options, response } from "@/lib/http";
export const OPTIONS = options;
export async function PUT(request, { params }) {
  if (!checkOrigin(request)) return response({ error: "Invalid origin." }, 403, request);
  try { const auth = await requireUser(request, "ADMIN"); if (auth.error) return auth.error; const data = await body(request); if (!Array.isArray(data?.quizzes)) return response({ error: "Invalid quizzes." }, 400, request); await replaceLessonQuizzes((await params).id, data.quizzes); return response({ ok: true }, 200, request); } catch (error) { return failure(error, request); }
}
