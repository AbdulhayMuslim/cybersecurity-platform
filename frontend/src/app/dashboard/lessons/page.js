import LessonsLibrary from "@/components/student/LessonsLibrary";
import { courses } from "@/data/studentLearning";

export default function LessonsPage() {
  return <LessonsLibrary courses={courses} />;
}
