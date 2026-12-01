import { notFound } from "next/navigation";
import CourseDetail from "@/components/student/CourseDetail";
import { courses, getCourse } from "@/data/studentLearning";

export function generateStaticParams() { return courses.map((course) => ({ courseId: course.id })); }

export default async function CoursePage({ params }) {
  const { courseId } = await params;
  const course = getCourse(courseId);
  if (!course) notFound();
  return <CourseDetail course={course} />;
}
