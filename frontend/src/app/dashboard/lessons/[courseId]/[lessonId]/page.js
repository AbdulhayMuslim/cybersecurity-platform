"use client";
import { useParams } from "next/navigation";
import LessonExperience from "@/components/student/LessonExperience";
import { getCourse, getLesson } from "@/data/studentLearning";
export default function LessonPage() {
  const { courseId, lessonId } = useParams();
  const course = getCourse(courseId), lesson = getLesson(courseId, lessonId);
  return course && lesson ? <LessonExperience course={course} lesson={lesson} /> : null;
}
