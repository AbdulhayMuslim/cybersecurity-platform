import { createHash } from "node:crypto";
import { prisma } from "./db";

export async function catalogVersion(db = prisma) {
  const [courses, levels] = await Promise.all([
    db.course.findMany({
      select: {
        id: true, updatedAt: true, status: true, sortOrder: true,
        lessons: { select: { id: true, updatedAt: true, status: true, sortOrder: true }, orderBy: { id: "asc" } },
      },
      orderBy: { id: "asc" },
    }),
    db.achievementLevel.findMany({
      select: { id: true, sortOrder: true, courses: { select: { courseId: true, sortOrder: true }, orderBy: { courseId: "asc" } } },
      orderBy: { id: "asc" },
    }),
  ]);
  return createHash("sha256").update(JSON.stringify({ courses, levels })).digest("hex");
}
