"use client";

import CourseCard from "@/components/student/CourseCard";
import CoursePagination from "@/components/student/CoursePagination";
import { PageHeading } from "@/components/student/LearningUI";
import { useStudentCatalog } from "@/data/studentLearning";
import useResponsivePagination from "@/hooks/useResponsivePagination";

export default function CoursesPage() {
  const courses = useStudentCatalog();
  const { page, totalPages, pageItems, setCurrentPage } = useResponsivePagination(courses);
  return (
    <div className="space-y-4 lg:space-y-6">
      <PageHeading title="Courses" />
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4" aria-label="Courses">
        {pageItems.map((course) => <CourseCard key={course.id} course={course} />)}
      </section>
      <CoursePagination currentPage={page} totalPages={totalPages} onPageChange={setCurrentPage} />
    </div>
  );
}
