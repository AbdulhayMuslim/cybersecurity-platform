import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { body, checkOrigin, failure, options, response } from "@/lib/http";
export const OPTIONS = options;
export async function POST(request) {
  if (!checkOrigin(request)) return response({ error: "Invalid origin." }, 403, request);
  try {
    const auth = await requireUser(request, "STUDENT"); if (auth.error) return auth.error;
    const data = await body(request);
    const quiz = await prisma.quiz.findFirst({ where: { slug: data?.quizId, lesson: { slug: data?.lessonId, course: { slug: data?.courseId, status: "PUBLISHED" }, status: "PUBLISHED" }, status: "PUBLISHED" }, include: { questions: { orderBy: { sortOrder: "asc" }, include: { options: { orderBy: { sortOrder: "asc" } } } }, lesson: true } });
    if (!quiz) return response({ error: "Quiz not found." }, 404, request);
    const progress = await prisma.lessonProgress.findUnique({ where: { userId_lessonId: { userId: auth.user.id, lessonId: quiz.lessonId } } });
    if (!progress?.stepsCompletedAt) return response({ error: "Complete the lesson first." }, 403, request);
    if (!Array.isArray(data.answers) || data.answers.length !== quiz.questions.length || !quiz.questions.length) return response({ error: "Answer every question." }, 400, request);
    const correct = quiz.questions.filter((question, index) => Number.isInteger(data.answers[index]) && question.options[data.answers[index]]?.isCorrect).length;
    const score = Math.round(correct / quiz.questions.length * 100);
    const passed = score >= quiz.passingScore;
    const firstPass = passed && !(await prisma.quizAttempt.count({ where: { userId: auth.user.id, quizId: quiz.id, passed: true } }));
    await prisma.quizAttempt.create({ data: { userId: auth.user.id, quizId: quiz.id, score, passed, answers: data.answers } });
    if (firstPass) await prisma.studentProfile.upsert({ where: { userId: auth.user.id }, create: { userId: auth.user.id, xp: quiz.lesson.xp }, update: { xp: { increment: quiz.lesson.xp } } });
    if (passed) {
      const lessonQuizzes = await prisma.quiz.findMany({ where: { lessonId: quiz.lessonId, status: "PUBLISHED" }, include: { attempts: { where: { userId: auth.user.id, passed: true }, take: 1 } } });
      if (lessonQuizzes.every((item) => item.attempts.length)) {
        await prisma.lessonProgress.update({ where: { userId_lessonId: { userId: auth.user.id, lessonId: quiz.lessonId } }, data: { completedAt: new Date() } });
        const levels = await prisma.achievementLevel.findMany({
          include: {
            courses: {
              include: {
                course: {
                  include: {
                    lessons: {
                      where: { status: "PUBLISHED" },
                      include: { progress: { where: { userId: auth.user.id, completedAt: { not: null } }, take: 1 } },
                    },
                  },
                },
              },
            },
          },
        });
        for (const level of levels) {
          const complete = level.courses.every((link) => link.course.lessons.length && link.course.lessons.every((item) => item.progress.length));
          if (complete) await prisma.achievementAward.upsert({ where: { userId_levelId: { userId: auth.user.id, levelId: level.id } }, create: { userId: auth.user.id, levelId: level.id }, update: {} });
        }
      }
    }
    return response({ score, passed }, 200, request);
  } catch (error) { return failure(error, request); }
}
