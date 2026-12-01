import { notFound } from "next/navigation";
import LessonExperience from "@/components/student/LessonExperience";
import { courses, getCourse, getLesson } from "@/data/studentLearning";

export function generateStaticParams() { return courses.flatMap((course) => course.lessons.map((lesson) => ({ courseId: course.id, lessonId: lesson.id }))); }

export default async function LessonPage({ params }) {
  const { courseId, lessonId } = await params;
  const course = getCourse(courseId); const lesson = getLesson(courseId, lessonId);
  if (!course || !lesson) notFound();
  return <LessonExperience course={course} lesson={lesson} />;
}
