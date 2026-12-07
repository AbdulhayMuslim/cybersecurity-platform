import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { failure, options, response } from "@/lib/http";
export const OPTIONS = options;
export async function GET(request) {
  try {
    const auth = await requireUser(request, "ADMIN"); if (auth.error) return auth.error;
    const [students, attempts, courses] = await Promise.all([
      prisma.user.count({ where: { role: "STUDENT" } }),
      prisma.quizAttempt.aggregate({ _avg: { score: true } }),
      prisma.course.findMany({ include: { lessons: { where: { status: "PUBLISHED" }, include: { progress: { where: { completedAt: { not: null } }, select: { userId: true } } } } } }),
    ]);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const dailyActive = await prisma.user.count({ where: { role: "STUDENT", lastActiveAt: { gte: today } } });
    const completion = Object.fromEntries(courses.map((course) => {
      const complete = new Map();
      for (const lesson of course.lessons) for (const progress of lesson.progress) complete.set(progress.userId, (complete.get(progress.userId) || 0) + 1);
      const count = [...complete.values()].filter((value) => value === course.lessons.length).length;
      return [course.slug, students && course.lessons.length ? Math.round(count / students * 100) : 0];
    }));
    return response({ students, dailyActive, averageQuizScore: attempts._avg.score == null ? null : Math.round(attempts._avg.score), completion }, 200, request);
  } catch (error) { return failure(error, request); }
}
