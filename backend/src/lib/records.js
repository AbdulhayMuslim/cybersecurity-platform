import { prisma } from "./db";
import { hashPassword } from "./auth";

const status = (value) => value === "Published" ? "PUBLISHED" : "DRAFT";
const displayStatus = (value) => value === "PUBLISHED" ? "Published" : "Draft";
const uniqueSlug = (value) => String(value || crypto.randomUUID()).toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "").slice(0, 150) || crypto.randomUUID();
const courseView = (row) => ({ id: row.slug, _recordId: row.id, title: row.title, order: row.sortOrder + 1, status: displayStatus(row.status), image: row.imageUrl || "", lessons: row._count?.lessons ?? 0 });
const lessonView = (row) => ({ id: `${row.course.slug}/${row.slug}`, _recordId: row.id, title: row.title, course: row.course.title, courseId: row.course.slug, order: row.sortOrder + 1, status: displayStatus(row.status), image: row.imageUrl || "", contentSteps: row.steps.map((step) => ({ id: step.id, title: step.title, body: step.body })), steps: row.steps.length, quizzes: row._count?.quizzes ?? 0 });
const quizView = (row) => ({ id: `${row.lesson.course.slug}/${row.lesson.slug}/${row.slug}`, _recordId: row.id, title: row.title, course: row.lesson.course.title, courseId: row.lesson.course.slug, lesson: row.lesson.title, lessonId: row.lesson.slug, passingScore: row.passingScore, status: displayStatus(row.status), questions: row.questions.length, questionsData: row.questions.map((question) => ({ id: question.id, type: question.type, prompt: question.prompt, options: question.options.map((option) => option.text), answer: question.options.findIndex((option) => option.isCorrect), explanation: question.explanation })) });
const studentView = (row) => ({ id: row.id, _recordId: row.id, name: row.name, email: row.email, status: row.status === "ACTIVE" ? "Active" : "Suspended", lastActive: row.lastActiveAt?.toISOString() || "—", completedLessons: row.progress.length, averageScore: row.attempts.length ? Math.round(row.attempts.reduce((sum, attempt) => sum + attempt.score, 0) / row.attempts.length) : null, avatarUrl: row.avatarUrl });
const adminView = (row) => ({ id: row.id, _recordId: row.id, name: row.name, email: row.email, status: row.status === "ACTIVE" ? "Active" : "Suspended", lastActive: row.lastActiveAt?.toISOString() || "—", avatarUrl: row.avatarUrl });
const quizInclude = { questions: { orderBy: { sortOrder: "asc" }, include: { options: { orderBy: { sortOrder: "asc" } } } }, lesson: { include: { course: true } } };
const lessonInclude = { course: true, steps: { orderBy: { sortOrder: "asc" } }, _count: { select: { quizzes: true } } };

export async function listRecords(kind) {
  if (kind === "courses") return (await prisma.course.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], include: { _count: { select: { lessons: true } } } })).map(courseView);
  if (kind === "content") return (await prisma.lesson.findMany({ orderBy: [{ course: { sortOrder: "asc" } }, { sortOrder: "asc" }, { createdAt: "desc" }], include: lessonInclude })).map(lessonView);
  if (kind === "quizzes") return (await prisma.quiz.findMany({ include: quizInclude })).map(quizView);
  if (kind === "students") return (await prisma.user.findMany({ where: { role: "STUDENT" }, include: { progress: { where: { completedAt: { not: null } } }, attempts: { select: { score: true } } }, orderBy: { createdAt: "desc" } })).map(studentView);
  if (kind === "admins") return (await prisma.user.findMany({ where: { role: "ADMIN" }, orderBy: { createdAt: "desc" } })).map(adminView);
  return null;
}

async function courseId(value) { return (await prisma.course.findUnique({ where: { slug: value } }))?.id; }
async function lessonId(value) { return (await prisma.lesson.findUnique({ where: { id: value } }))?.id; }

function validateLessonSteps(steps) {
  if (!Array.isArray(steps) || steps.length > 100 || steps.some((step) =>
    typeof step?.title !== "string" || !step.title.trim() || step.title.length > 200 ||
    typeof step.body !== "string" || step.body.length > 10000000
  )) throw new Error("Invalid lesson content.");
}

export async function createRecord(kind, values) {
  if (kind === "courses") {
    const row = await prisma.$transaction(async (tx) => {
      await tx.course.updateMany({ data: { sortOrder: { increment: 1 } } });
      return tx.course.create({ data: { slug: uniqueSlug(values.id || values.title), title: values.title.trim(), description: values.description || "", imageUrl: values.image || null, status: status(values.status), sortOrder: 0 }, include: { _count: { select: { lessons: true } } } });
    }); return courseView(row);
  }
  if (kind === "content") {
    const parent = await courseId(values.courseId);
    if (!parent) throw new Error("Choose a course.");
    validateLessonSteps(values.contentSteps || []);
    const quizSlugs = values.quizzes === undefined ? null : validateQuizzes(values.quizzes);
    const row = await prisma.$transaction(async (tx) => {
      await tx.lesson.updateMany({ where: { courseId: parent }, data: { sortOrder: { increment: 1 } } });
      const lesson = await tx.lesson.create({ data: { courseId: parent, slug: uniqueSlug(values.id?.split("/").at(-1) || values.title), title: values.title.trim(), imageUrl: values.image || null, status: status(values.status), sortOrder: 0, steps: { create: (values.contentSteps || []).map((step, sortOrder) => ({ title: step.title, body: step.body, sortOrder })) } } });
      if (quizSlugs) await syncLessonQuizzes(tx, lesson.id, values.quizzes, quizSlugs);
      return tx.lesson.findUnique({ where: { id: lesson.id }, include: lessonInclude });
    }); return lessonView(row);
  }
  if (kind === "students") {
    const row = await prisma.user.create({ data: { name: values.name.trim(), email: values.email.trim().toLowerCase(), passwordHash: hashPassword(values.password), role: "STUDENT", status: values.status === "Suspended" ? "SUSPENDED" : "ACTIVE", profile: { create: {} } }, include: { progress: true, attempts: true } }); return studentView(row);
  }
  if (kind === "admins") {
    const row = await prisma.user.create({ data: { name: values.name.trim(), email: values.email.trim().toLowerCase(), passwordHash: hashPassword(values.password), role: "ADMIN", status: values.status === "Suspended" ? "SUSPENDED" : "ACTIVE" } }); return adminView(row);
  }
  throw new Error("Unsupported record type.");
}

export async function updateRecord(kind, id, values) {
  if (kind === "courses") return courseView(await prisma.course.update({ where: { id }, data: { title: values.title?.trim(), description: values.description, imageUrl: values.image, status: values.status ? status(values.status) : undefined, sortOrder: values.order ? values.order - 1 : undefined }, include: { _count: { select: { lessons: true } } } }));
  if (kind === "content") {
    const parent = values.courseId ? await courseId(values.courseId) : undefined;
    if (values.courseId && !parent) throw new Error("Choose a course.");
    if (values.contentSteps !== undefined) validateLessonSteps(values.contentSteps);
    const quizSlugs = values.quizzes === undefined ? null : validateQuizzes(values.quizzes);
    const row = await prisma.$transaction(async (tx) => {
      await tx.lesson.update({ where: { id }, data: { title: values.title?.trim(), courseId: parent, imageUrl: values.image, status: values.status ? status(values.status) : undefined, sortOrder: values.order ? values.order - 1 : undefined } });
      if (values.contentSteps !== undefined) {
        const existing = await tx.lessonStep.findMany({ where: { lessonId: id }, orderBy: { sortOrder: "asc" } });
        const sameOrder = existing.length === values.contentSteps.length && values.contentSteps.every((step, index) => step.id === existing[index].id);
        if (sameOrder) {
          for (const [index, step] of values.contentSteps.entries()) {
            if (step.title !== existing[index].title || step.body !== existing[index].body) await tx.lessonStep.update({ where: { id: step.id }, data: { title: step.title, body: step.body } });
          }
        } else {
          await tx.lessonStepVisit.deleteMany({ where: { lessonId: id } });
          await tx.lessonStep.deleteMany({ where: { lessonId: id } });
          await tx.lessonStep.createMany({ data: values.contentSteps.map((step, sortOrder) => ({ lessonId: id, title: step.title, body: step.body, sortOrder })) });
        }
      }
      if (quizSlugs) await syncLessonQuizzes(tx, id, values.quizzes, quizSlugs);
      return tx.lesson.findUnique({ where: { id }, include: lessonInclude });
    }); return lessonView(row);
  }
  if (kind === "students") return studentView(await prisma.user.update({ where: { id }, data: { name: values.name?.trim(), pendingEmail: values.email?.trim().toLowerCase(), status: values.status ? values.status === "Suspended" ? "SUSPENDED" : "ACTIVE" : undefined }, include: { progress: { where: { completedAt: { not: null } } }, attempts: true } }));
  if (kind === "admins") return adminView(await prisma.user.update({ where: { id, role: "ADMIN" }, data: { name: values.name?.trim(), pendingEmail: values.email?.trim().toLowerCase(), status: values.status ? values.status === "Suspended" ? "SUSPENDED" : "ACTIVE" : undefined } }));
  throw new Error("Unsupported record type.");
}

export async function deleteRecord(kind, id) {
  if (kind === "courses") { if (await prisma.lesson.count({ where: { courseId: id } })) throw new Error("Move or delete this course's lessons first."); await prisma.course.delete({ where: { id } }); }
  else if (kind === "content") await prisma.lesson.delete({ where: { id } });
  else if (kind === "students") await prisma.user.delete({ where: { id, role: "STUDENT" } });
  else if (kind === "admins") await prisma.user.delete({ where: { id, role: "ADMIN" } });
  else throw new Error("Unsupported record type.");
}

function validateQuizzes(quizzes) {
  if (!Array.isArray(quizzes) || quizzes.some((quiz) => quiz?.id !== undefined && typeof quiz.id !== "string")) throw new Error("Invalid quiz content.");
  const slugs = quizzes.map((quiz) => quiz?.id?.split("/").at(-1) || uniqueSlug(quiz?.title));
  if (new Set(slugs).size !== slugs.length || slugs.some((slug) => !/^[a-z0-9-]{1,150}$/.test(slug))) throw new Error("Invalid quiz content.");
  if (quizzes.length > 30 || quizzes.some((quiz) =>
    typeof quiz?.title !== "string" || !quiz.title.trim() || quiz.title.length > 200 ||
    !["Draft", "Published"].includes(quiz.status) ||
    !Number.isInteger(quiz.passingScore) || quiz.passingScore < 0 || quiz.passingScore > 100 ||
    !Array.isArray(quiz.questions) || quiz.questions.length < 1 || quiz.questions.length > 100 ||
    quiz.questions.some((question) =>
      typeof question?.prompt !== "string" || !question.prompt.trim() || question.prompt.length > 10000 ||
      typeof question.type !== "string" || question.type.length > 40 ||
      !Array.isArray(question.options) || question.options.length < 2 || question.options.length > 10 ||
      question.options.some((option) => typeof option !== "string" || !option.trim() || option.length > 2000) ||
      !Number.isInteger(question.answer) || question.answer < 0 || question.answer >= question.options.length
    )
  )) throw new Error("Invalid quiz content.");
  return slugs;
}

async function syncLessonQuizzes(tx, lessonRecordId, quizzes, slugs) {
  const lesson = await tx.lesson.findUnique({ where: { id: lessonRecordId }, include: { quizzes: true } });
  if (!lesson) throw new Error("Lesson not found.");
  const kept = [];
  for (const [sortOrder, source] of quizzes.entries()) {
    const slug = slugs[sortOrder];
    const existing = lesson.quizzes.find((item) => item.slug === slug);
    const quiz = existing
      ? await tx.quiz.update({ where: { id: existing.id }, data: { title: source.title.trim(), status: status(source.status), passingScore: source.passingScore, sortOrder } })
      : await tx.quiz.create({ data: { lessonId: lesson.id, slug, title: source.title.trim(), status: status(source.status), passingScore: source.passingScore, sortOrder } });
    kept.push(quiz.id);
    if (Array.isArray(source.questions)) {
      await tx.quizQuestion.deleteMany({ where: { quizId: quiz.id } });
      for (const [index, question] of source.questions.entries()) {
        await tx.quizQuestion.create({ data: { quizId: quiz.id, type: question.type || "Multiple choice", prompt: question.prompt, explanation: question.explanation || null, sortOrder: index, options: { create: (question.options || []).map((text, optionIndex) => ({ text, isCorrect: optionIndex === question.answer, sortOrder: optionIndex })) } } });
      }
    }
  }
  await tx.quiz.deleteMany({ where: { lessonId: lesson.id, id: { notIn: kept } } });
}

export async function replaceLessonQuizzes(lessonRecordId, quizzes) {
  const slugs = validateQuizzes(quizzes);
  await prisma.$transaction(async (tx) => {
    await syncLessonQuizzes(tx, lessonRecordId, quizzes, slugs);
    await tx.lesson.update({ where: { id: lessonRecordId }, data: { updatedAt: new Date() } });
  });
}
