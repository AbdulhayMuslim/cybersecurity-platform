import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { failure, options, response } from "@/lib/http";
export const OPTIONS = options;
export async function GET(request, { params }) {
  try {
    const auth = await requireUser(request, "ADMIN"); if (auth.error) return auth.error;
    const student = await prisma.user.findFirst({ where: { id: (await params).id, role: "STUDENT" } });
    if (!student) return response({ error: "Student not found." }, 404, request);
    const rows = await prisma.lessonProgress.findMany({ where: { userId: student.id }, include: { lesson: { include: { course: true } } } });
    const attempts = await prisma.quizAttempt.findMany({ where: { userId: student.id }, orderBy: { submittedAt: "asc" }, include: { quiz: { include: { lesson: { include: { course: true } } } } } });
    const progress = { quizAttempts: attempts.map((attempt) => ({ courseId: attempt.quiz.lesson.course.slug, lessonId: attempt.quiz.lesson.slug, quizId: attempt.quiz.slug, score: attempt.score, date: attempt.submittedAt.toISOString() })) };
    for (const row of rows) if (row.stepsCompletedAt) progress[`${row.lesson.course.slug}/${row.lesson.slug}/steps`] = true;
    for (const attempt of attempts) if (attempt.passed) { const key = `${attempt.quiz.lesson.course.slug}/${attempt.quiz.lesson.slug}/${attempt.quiz.slug}`; progress[key] = Math.max(progress[key] || 0, attempt.score); }
    return response({ progress }, 200, request);
  } catch (error) { return failure(error, request); }
}
