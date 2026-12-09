import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { body, checkOrigin, failure, options, response } from "@/lib/http";
export const OPTIONS = options;
export async function POST(request) {
  if (!checkOrigin(request)) return response({ error: "Invalid origin." }, 403, request);
  try {
    const auth = await requireUser(request, "STUDENT"); if (auth.error) return auth.error;
    const data = await body(request);
    const lesson = await prisma.lesson.findFirst({
      where: { slug: data?.lessonId, course: { slug: data?.courseId, status: "PUBLISHED" }, status: "PUBLISHED" },
      include: { course: true },
    });
    if (!lesson) return response({ error: "Lesson not found." }, 404, request);
    if (!Number.isInteger(data?.stepIndex) || data.stepIndex < 0) return response({ error: "Invalid lesson step." }, 400, request);
    const previous = await prisma.lesson.findMany({
      where: { courseId: lesson.courseId, sortOrder: { lt: lesson.sortOrder }, status: "PUBLISHED" },
      include: {
        progress: { where: { userId: auth.user.id } },
        quizzes: {
          where: { status: "PUBLISHED" },
          include: { attempts: { where: { userId: auth.user.id, passed: true }, take: 1 } },
        },
      },
    });
    if (previous.some((item) => item.quizzes.length
      ? item.quizzes.some((quiz) => !quiz.attempts.length)
      : !item.progress.some((entry) => entry.stepsCompletedAt))) return response({ error: "Complete earlier lessons first." }, 403, request);
    const stepCount = await prisma.lessonStep.count({ where: { lessonId: lesson.id } });
    const quizCount = await prisma.quiz.count({ where: { lessonId: lesson.id, status: "PUBLISHED" } });
    if (data.stepIndex > stepCount) return response({ error: "Invalid lesson step." }, 400, request);
    const visited = await prisma.lessonStepVisit.count({ where: { userId: auth.user.id, lessonId: lesson.id } });
    if (data.stepIndex > visited) return response({ error: "Complete the earlier steps first." }, 403, request);
    await prisma.$transaction(async (tx) => {
      await tx.lessonStepVisit.upsert({ where: { userId_lessonId_stepIndex: { userId: auth.user.id, lessonId: lesson.id, stepIndex: data.stepIndex } }, create: { userId: auth.user.id, lessonId: lesson.id, stepIndex: data.stepIndex }, update: {} });
      if (data.stepIndex === stepCount) await tx.lessonProgress.upsert({ where: { userId_lessonId: { userId: auth.user.id, lessonId: lesson.id } }, create: { userId: auth.user.id, lessonId: lesson.id, stepsCompletedAt: new Date(), completedAt: quizCount === 0 ? new Date() : undefined }, update: { stepsCompletedAt: new Date(), ...(quizCount === 0 ? { completedAt: new Date() } : {}) } });
    });
    return response({ ok: true, complete: data.stepIndex === stepCount }, 200, request);
  } catch (error) { return failure(error, request); }
}
