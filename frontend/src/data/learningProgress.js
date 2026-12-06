"use client";

import { useSyncExternalStore } from "react";
import { courses, levels } from "./studentLearning";

const storageKey = "am-security-learning-progress-v1";
const listeners = new Set();
const serverSnapshot = {};
let snapshot = {};
let initialized = false;

function readProgress() {
  if (!initialized && typeof window !== "undefined") {
    try {
      const saved = JSON.parse(window.localStorage.getItem(storageKey) || "{}");
      snapshot = saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
    } catch { snapshot = {}; }
    initialized = true;
  }
  return snapshot;
}

function subscribe(listener) {
  listeners.add(listener);
  const onStorage = (event) => {
    if (event.key !== storageKey) return;
    try {
      const saved = JSON.parse(event.newValue || "{}");
      snapshot = saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
    } catch { snapshot = {}; }
    initialized = true;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useLearningProgress() {
  return useSyncExternalStore(subscribe, readProgress, () => serverSnapshot);
}

export function clearLearningProgress() {
  snapshot = {};
  initialized = true;
  window.localStorage.removeItem(storageKey);
  listeners.forEach((listener) => listener());
}

export function lessonStepsComplete(courseId, lessonId, progress) {
  const lesson = courses.find((item) => item.id === courseId)?.lessons.find((item) => item.id === lessonId);
  return progress[`${courseId}/${lessonId}/steps`] === true || (lesson && lessonComplete(courseId, lesson, progress));
}

export function recordLessonStepsComplete(courseId, lessonId) {
  const current = readProgress();
  if (!lessonUnlocked(courses.find((item) => item.id === courseId), lessonId, current)) return;
  const key = `${courseId}/${lessonId}/steps`;
  if (current[key]) return;
  snapshot = { ...current, [key]: true };
  window.localStorage.setItem(storageKey, JSON.stringify(snapshot));
  listeners.forEach((listener) => listener());
}

export function recordQuizAttempt(courseId, lessonId, quizId, score) {
  const course = courses.find((item) => item.id === courseId);
  const lesson = course?.lessons.find((item) => item.id === lessonId);
  const quiz = lesson?.quizzes.find((item) => item.id === quizId);
  const current = readProgress();
  if (!quiz || !lessonUnlocked(course, lessonId, current) || !lessonStepsComplete(courseId, lessonId, current)) return;
  const attempt = { courseId, lessonId, quizId, score, date: new Date().toISOString() };
  const key = `${courseId}/${lessonId}/${quizId}`;
  snapshot = {
    ...current,
    quizAttempts: [...(Array.isArray(current.quizAttempts) ? current.quizAttempts : []), attempt],
    ...(score >= quiz.passingScore ? { [key]: Math.max(current[key] || 0, score) } : {}),
  };
  window.localStorage.setItem(storageKey, JSON.stringify(snapshot));
  listeners.forEach((listener) => listener());
}

export function quizResults(progress) {
  const attempts = Array.isArray(progress.quizAttempts) ? progress.quizAttempts : [];
  const results = attempts.flatMap((attempt, index) => {
    const course = courses.find((item) => item.id === attempt.courseId);
    const lesson = course?.lessons.find((item) => item.id === attempt.lessonId);
    const quiz = lesson?.quizzes.find((item) => item.id === attempt.quizId);
    if (!quiz || !Number.isFinite(attempt.score)) return [];
    return [{ ...attempt, title: lesson.title, course: course.shortTitle || course.title, passingScore: quiz.passingScore, key: `${course.id}/${lesson.id}/${quiz.id}`, index }];
  });
  // Include passes saved before attempt history was introduced.
  for (const course of courses) for (const lesson of course.lessons) for (const quiz of lesson.quizzes) {
    const key = `${course.id}/${lesson.id}/${quiz.id}`;
    if ((progress[key] || 0) >= quiz.passingScore && !results.some((item) => item.key === key)) {
      results.push({ courseId: course.id, lessonId: lesson.id, quizId: quiz.id, score: progress[key], title: lesson.title, course: course.shortTitle || course.title, passingScore: quiz.passingScore, key, date: null, index: -1 });
    }
  }
  return results.sort((a, b) => (b.date ? Date.parse(b.date) : 0) - (a.date ? Date.parse(a.date) : 0) || b.index - a.index);
}

export function quizSummary(progress) {
  const results = quizResults(progress);
  return {
    results,
    average: results.length ? Math.round(results.reduce((sum, item) => sum + item.score, 0) / results.length) : null,
    best: results.length ? Math.max(...results.map((item) => item.score)) : null,
  };
}

export function lessonComplete(courseId, lesson, progress) {
  return lesson.quizzes.length > 0 && lesson.quizzes.every((quiz) => (progress[`${courseId}/${lesson.id}/${quiz.id}`] || 0) >= quiz.passingScore);
}

export function courseProgress(course, progress) {
  return course.lessons.length ? Math.round(course.lessons.filter((lesson) => lessonComplete(course.id, lesson, progress)).length / course.lessons.length * 100) : 0;
}

export function learningSummary(progress) {
  const quiz = quizSummary(progress);
  const completedLessons = courses.reduce((sum, course) => sum + course.lessons.filter((lesson) => lessonComplete(course.id, lesson, progress)).length, 0);
  const totalLessons = courses.reduce((sum, course) => sum + course.lessons.length, 0);
  const completedCourses = courses.filter((course) => courseProgress(course, progress) === 100).length;
  const startedCourses = courses.filter((course) => course.lessons.some((lesson) =>
    lessonComplete(course.id, lesson, progress) ||
    progress[`${course.id}/${lesson.id}/steps`] === true ||
    quiz.results.some((result) => result.courseId === course.id)
  )).length;
  return {
    completedLessons,
    totalLessons,
    overall: totalLessons ? Math.round(completedLessons / totalLessons * 100) : 0,
    completedCourses,
    startedCourses,
    quiz,
  };
}

export function levelProgress(level, progress) {
  const levelCourses = level.courseIds.map((id) => courses.find((course) => course.id === id)).filter(Boolean);
  return levelCourses.length ? Math.round(levelCourses.reduce((sum, course) => sum + courseProgress(course, progress), 0) / levelCourses.length) : 0;
}

export function levelUnlocked(index) {
  return index >= 0 && index < levels.length;
}

export function lessonUnlocked(course, lessonId, progress) {
  if (!course) return false;
  const index = course.lessons.findIndex((lesson) => lesson.id === lessonId);
  return index >= 0 && course.lessons.slice(0, index).every((lesson) => lessonComplete(course.id, lesson, progress));
}
