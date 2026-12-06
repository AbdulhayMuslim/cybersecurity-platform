import { courses, getQuiz } from "./studentLearning";

// These records mirror the learning catalog used by the student dashboard.
// Administrative edits remain browser-local until a shared content service exists.
export const adminCourses = courses.map((course) => ({
  id: course.id,
  title: course.title,
  lessons: course.lessons.length,
  quizzes: course.lessons.reduce((total, lesson) => total + lesson.quizzes.length, 0),
  status: "Published",
}));

export const adminLessons = courses.flatMap((course) => course.lessons.map((lesson, index) => ({
  id: `${course.id}/${lesson.id}`,
  title: lesson.title,
  course: course.title,
  courseId: course.id,
  order: index + 1,
  steps: 3,
  quizzes: lesson.quizzes.length,
  status: "Published",
})));

export const adminQuizzes = courses.flatMap((course) => course.lessons.flatMap((lesson) => lesson.quizzes.map((quiz) => ({
  id: `${course.id}/${lesson.id}/${quiz.id}`,
  title: quiz.title,
  course: course.title,
  courseId: course.id,
  lesson: lesson.title,
  lessonId: lesson.id,
  questions: getQuiz(course.id, lesson.id, quiz.id)?.questions.length || 0,
  passingScore: quiz.passingScore,
  status: "Published",
}))));

export const adminStudents = [
  { id: "local-student", name: "Alex Student", email: "alex@example.com", status: "Active", completedLessons: 0, averageScore: null },
];
