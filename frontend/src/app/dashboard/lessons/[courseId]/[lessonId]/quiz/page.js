import { notFound } from "next/navigation";
import QuizExperience from "@/components/student/QuizExperience";
import { courses, getQuiz } from "@/data/studentLearning";

export function generateStaticParams() { return courses.flatMap((course) => course.lessons.map((lesson) => ({ courseId: course.id, lessonId: lesson.id }))); }

export default async function QuizPage({ params }) {
  const { courseId, lessonId } = await params;
  const quiz = getQuiz(courseId, lessonId);
  if (!quiz) notFound();
  return <QuizExperience quiz={quiz} courseId={courseId} lessonId={lessonId} />;
}
