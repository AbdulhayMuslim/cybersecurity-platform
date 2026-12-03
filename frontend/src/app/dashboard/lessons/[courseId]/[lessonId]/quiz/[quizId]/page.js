import { notFound } from "next/navigation";
import QuizExperience from "@/components/student/QuizExperience";
import { courses, getQuiz } from "@/data/studentLearning";

export function generateStaticParams() {
  return courses.flatMap((course) => course.lessons.flatMap((lesson) => lesson.quizzes.map((quiz) => ({ courseId: course.id, lessonId: lesson.id, quizId: quiz.id }))));
}

export default async function QuizPage({ params }) {
  const { courseId, lessonId, quizId } = await params;
  const quiz = getQuiz(courseId, lessonId, quizId);
  if (!quiz) notFound();
  return <QuizExperience quiz={quiz} courseId={courseId} lessonId={lessonId} />;
}
