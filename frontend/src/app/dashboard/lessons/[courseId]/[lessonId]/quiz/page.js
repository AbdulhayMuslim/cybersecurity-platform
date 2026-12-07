"use client";
import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { getLesson } from "@/data/studentLearning";
export default function QuizPage() {
  const { courseId, lessonId } = useParams();
  const router = useRouter();
  const quizId = getLesson(courseId, lessonId)?.quizzes[0]?.id;
  useEffect(() => { if (quizId) router.replace(`/dashboard/lessons/${courseId}/${lessonId}/quiz/${quizId}`); }, [courseId, lessonId, quizId, router]);
  return null;
}
