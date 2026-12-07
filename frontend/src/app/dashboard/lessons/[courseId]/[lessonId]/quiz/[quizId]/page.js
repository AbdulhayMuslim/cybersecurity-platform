"use client";
import { useParams } from "next/navigation";
import QuizExperience from "@/components/student/QuizExperience";
import { getQuiz } from "@/data/studentLearning";
export default function QuizPage() {
  const { courseId, lessonId, quizId } = useParams();
  const quiz = getQuiz(courseId, lessonId, quizId);
  return quiz ? <QuizExperience quiz={quiz} courseId={courseId} lessonId={lessonId} /> : null;
}
