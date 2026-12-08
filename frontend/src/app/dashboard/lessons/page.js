"use client";

import LessonsLibrary from "@/components/student/LessonsLibrary";
import { useStudentCatalog } from "@/data/studentLearning";

export default function LessonsPage() {
  const courses = useStudentCatalog();
  return <LessonsLibrary courses={courses} />;
}
