// Only an image explicitly assigned to this record should appear in its card.
export function courseImage(course) {
  return course?.image || "";
}

export function lessonImage(lesson) {
  return lesson?.image || "";
}
