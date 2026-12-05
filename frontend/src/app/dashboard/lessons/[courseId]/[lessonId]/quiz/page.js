import { notFound, redirect } from "next/navigation";
import { courses, getLesson } from "@/data/studentLearning";

export function generateStaticParams() { return courses.flatMap((course) => course.lessons.map((lesson) => ({ courseId: course.id, lessonId: lesson.id }))); }

export default async function QuizPage({ params }) {
  const { courseId, lessonId } = await params;
  const quizId = getLesson(courseId, lessonId)?.quizzes[0]?.id;
  if (!quizId) notFound();
  redirect(`/dashboard/lessons/${courseId}/${lessonId}/quiz/${quizId}`);
}
