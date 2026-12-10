import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { failure, options, response } from "@/lib/http";
import { catalogVersion } from "@/lib/catalogVersion";
export const OPTIONS = options;
export async function GET(request) {
  try {
    const auth = await requireUser(request); if (auth.error) return auth.error;
    const { rows, levelRows, version } = await prisma.$transaction(async (tx) => ({
      rows: await tx.course.findMany({ where: { status: "PUBLISHED" }, orderBy: { sortOrder: "asc" }, include: { lessons: { where: { status: "PUBLISHED" }, orderBy: { sortOrder: "asc" }, include: { steps: { orderBy: { sortOrder: "asc" } }, quizzes: { where: { status: "PUBLISHED" }, orderBy: { sortOrder: "asc" }, include: { questions: { orderBy: { sortOrder: "asc" }, include: { options: { orderBy: { sortOrder: "asc" } } } } } } } } } }),
      levelRows: await tx.achievementLevel.findMany({ orderBy: { sortOrder: "asc" }, include: { courses: { orderBy: { sortOrder: "asc" }, include: { course: true } } } }),
      version: await catalogVersion(tx),
    }), { isolationLevel: "RepeatableRead", timeout: 15000 });
    const courses = rows.map((course) => ({ id: course.slug, title: course.title, shortTitle: course.shortTitle, description: course.description, image: course.imageUrl, icon: course.icon, color: course.color, lessons: course.lessons.map((lesson) => ({ id: lesson.slug, title: lesson.title, description: lesson.description, image: lesson.imageUrl, xp: lesson.xp, contentSteps: lesson.steps.map((step) => ({ title: step.title, body: step.body })), quizzes: lesson.quizzes.map((quiz) => ({ id: quiz.slug, title: quiz.title, passingScore: quiz.passingScore, questions: quiz.questions.map((question) => ({ id: question.id, prompt: question.prompt, options: question.options.map((option) => option.text) })) })) })) }));
    const levels = levelRows.map((level) => ({ id: level.slug, title: level.title, description: level.description, icon: level.icon, courseIds: level.courses.map((link) => link.course.slug) }));
    return response({ courses, levels, version }, 200, request);
  } catch (error) { return failure(error, request); }
}
