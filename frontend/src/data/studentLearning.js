"use client";

import { useSyncExternalStore } from "react";
import { studentApi } from "@/services/api";

export const courses = [];
export const levels = [];
const listeners = new Set();
const emptySnapshot = [];
let courseSnapshot = [];

export function useStudentCatalog() {
  return useSyncExternalStore((listener) => { listeners.add(listener); return () => listeners.delete(listener); }, () => courseSnapshot, () => emptySnapshot);
}

let catalogPromise;
let catalogSignature;
let catalogRefresh;
export function loadStudentCatalog(force = false) {
  if (force) catalogPromise = null;
  catalogPromise ??= studentApi.catalog().then((data) => {
    const signature = data.version ?? JSON.stringify(data);
    const changed = catalogSignature !== undefined && catalogSignature !== signature;
    catalogSignature = signature;
    courses.splice(0, courses.length, ...data.courses.map((course) => ({
      progress: 0,
      mastery: 0,
      completedLessons: 0,
      quizScore: null,
      ...course,
      lessons: course.lessons.map((lesson) => ({ status: "available", ...lesson })),
    })));
    levels.splice(0, levels.length, ...data.levels);
    courseSnapshot = [...courses];
    listeners.forEach((listener) => listener());
    return { ...data, changed };
  }).catch((error) => { catalogPromise = null; throw error; });
  return catalogPromise;
}

export function refreshStudentCatalog() {
  catalogRefresh ??= studentApi.catalogVersion().then(({ version }) =>
    version === catalogSignature ? { changed: false } : loadStudentCatalog(true)
  ).finally(() => { catalogRefresh = null; });
  return catalogRefresh;
}

export function getCourse(courseId) {
  return courses.find((course) => course.id === courseId);
}

export function getLesson(courseId, lessonId) {
  return getCourse(courseId)?.lessons.find((lesson) => lesson.id === lessonId);
}

export function getQuiz(courseId, lessonId, quizId = "knowledge-check") {
  const course = getCourse(courseId);
  const quiz = getLesson(courseId, lessonId)?.quizzes.find((item) => item.id === quizId);
  return course && quiz ? { ...quiz, courseTitle: course.title } : null;
}
