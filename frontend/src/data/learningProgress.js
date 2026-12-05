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
  return () => listeners.delete(listener);
}

export function useLearningProgress() {
  return useSyncExternalStore(subscribe, readProgress, () => serverSnapshot);
}

export function recordQuizPass(courseId, lessonId, quizId, score) {
  const course = courses.find((item) => item.id === courseId);
  const lesson = course?.lessons.find((item) => item.id === lessonId);
  const quiz = lesson?.quizzes.find((item) => item.id === quizId);
  if (!quiz || score < quiz.passingScore) return;
  const key = `${courseId}/${lessonId}/${quizId}`;
  const current = readProgress();
  if (!lessonUnlocked(course, lessonId, current)) return;
  if ((current[key] || 0) >= score) return;
  snapshot = { ...current, [key]: score };
  window.localStorage.setItem(storageKey, JSON.stringify(snapshot));
  listeners.forEach((listener) => listener());
}

export function lessonComplete(courseId, lesson, progress) {
  return lesson.quizzes.length > 0 && lesson.quizzes.every((quiz) => (progress[`${courseId}/${lesson.id}/${quiz.id}`] || 0) >= quiz.passingScore);
}

export function courseProgress(course, progress) {
  return course.lessons.length ? Math.round(course.lessons.filter((lesson) => lessonComplete(course.id, lesson, progress)).length / course.lessons.length * 100) : 0;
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
