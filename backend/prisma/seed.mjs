import { readFileSync } from "node:fs";
import { PrismaClient } from "@prisma/client";
import { randomBytes, scryptSync } from "node:crypto";

const prisma = new PrismaClient();
const data = JSON.parse(readFileSync(new URL("./seed-data.json", import.meta.url), "utf8"));
const hashPassword = (password) => { const salt = randomBytes(16).toString("hex"); return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`; };

try {
  for (const [courseIndex, source] of data.courses.entries()) {
    const course = await prisma.course.upsert({ where: { slug: source.id }, create: { slug: source.id, title: source.title, shortTitle: source.shortTitle, description: source.description, icon: source.icon, color: source.color, status: "PUBLISHED", sortOrder: courseIndex }, update: {} });
    for (const [lessonIndex, item] of source.lessons.entries()) {
      const lesson = await prisma.lesson.upsert({ where: { courseId_slug: { courseId: course.id, slug: item.id } }, create: { courseId: course.id, slug: item.id, title: item.title, description: item.description, xp: item.xp, status: "PUBLISHED", sortOrder: lessonIndex }, update: {} });
      if (!(await prisma.lessonStep.count({ where: { lessonId: lesson.id } }))) {
        const content = item.stepsData;
        const steps = [
          { title: content.idea, body: content.example },
          { title: "Key point", body: content.cue },
          { title: "Check your understanding", body: content.question },
        ];
        await prisma.lessonStep.createMany({ data: steps.map((step, sortOrder) => ({ ...step, lessonId: lesson.id, sortOrder })) });
      }
      for (const [quizIndex, sourceQuiz] of item.quizzes.entries()) {
        const quiz = await prisma.quiz.upsert({ where: { lessonId_slug: { lessonId: lesson.id, slug: sourceQuiz.id } }, create: { lessonId: lesson.id, slug: sourceQuiz.id, title: sourceQuiz.title, passingScore: sourceQuiz.passingScore, status: "PUBLISHED", sortOrder: quizIndex }, update: {} });
        if (!(await prisma.quizQuestion.count({ where: { quizId: quiz.id } }))) {
          for (const [sortOrder, question] of sourceQuiz.questions.entries()) {
            await prisma.quizQuestion.create({ data: { quizId: quiz.id, prompt: question.prompt, explanation: question.explanation, sortOrder, options: { create: question.options.map((text, index) => ({ text, isCorrect: index === question.answer, sortOrder: index })) } } });
          }
        }
      }
    }
  }
  for (const [sortOrder, level] of data.levels.entries()) {
    const row = await prisma.achievementLevel.upsert({ where: { slug: level.id }, create: { slug: level.id, title: level.title, description: level.description, icon: level.icon, sortOrder }, update: {} });
    for (const [index, courseSlug] of level.courseIds.entries()) {
      const course = await prisma.course.findUnique({ where: { slug: courseSlug } });
      await prisma.levelCourse.upsert({ where: { levelId_courseId: { levelId: row.id, courseId: course.id } }, create: { levelId: row.id, courseId: course.id, sortOrder: index }, update: {} });
    }
  }
  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    if (!(await prisma.user.count({ where: { role: "ADMIN" } }))) {
      const email = process.env.ADMIN_EMAIL.toLowerCase();
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) throw new Error("Admin seed email belongs to another account.");
      await prisma.user.create({ data: { email, name: process.env.ADMIN_NAME || "AM Security Admin", role: "ADMIN", passwordHash: hashPassword(process.env.ADMIN_PASSWORD) } });
    }
  }
  if (process.env.SUPER_ADMIN_EMAIL && process.env.SUPER_ADMIN_PASSWORD) {
    if (!(await prisma.user.count({ where: { role: "SUPER_ADMIN" } }))) {
      const email = process.env.SUPER_ADMIN_EMAIL.toLowerCase();
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) throw new Error("Super admin seed email belongs to another account.");
      await prisma.user.create({ data: { email, name: process.env.SUPER_ADMIN_NAME || "AM Security Super Admin", role: "SUPER_ADMIN", passwordHash: hashPassword(process.env.SUPER_ADMIN_PASSWORD) } });
    }
  }
  console.info("Dashboard catalog seeded.");
} finally { await prisma.$disconnect(); }
