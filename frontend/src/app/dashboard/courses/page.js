import CourseCard from "@/components/student/CourseCard";
import { PageHeading } from "@/components/student/LearningUI";
import { courses } from "@/data/studentLearning";

export default function CoursesPage() {
  return (
    <div className="space-y-4 lg:space-y-6">
      <PageHeading title="Courses" />
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4" aria-label="Courses">
        {courses.map((course) => <CourseCard key={course.id} course={course} />)}
      </section>
    </div>
  );
}
