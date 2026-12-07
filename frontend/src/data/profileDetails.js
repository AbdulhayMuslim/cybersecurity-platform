"use client";
import { useSyncExternalStore } from "react";
import { profileApi } from "@/services/api";
const defaults = { student: { name: "", email: "" }, admin: { name: "", email: "" } };
const listeners = new Set();
let profiles = { ...defaults };
let loading;
function notify() { listeners.forEach((listener) => listener()); }
export function refreshProfileDetails() {
  loading ??= profileApi.get().then(({ profile }) => { profiles = { ...profiles, [profile.role === "ADMIN" ? "admin" : "student"]: profile }; notify(); }).finally(() => { loading = null; });
  return loading;
}
function subscribe(listener) { listeners.add(listener); refreshProfileDetails().catch(() => {}); return () => listeners.delete(listener); }
export function useProfileDetails(admin = false) { return useSyncExternalStore(subscribe, () => profiles[admin ? "admin" : "student"], () => defaults[admin ? "admin" : "student"]); }
export function profileFirstName(name, fallback) { const words = name.trim().split(/\s+/).filter(Boolean); return words.length >= 3 ? words.slice(0, 2).join(" ") : words[0] || fallback; }
export async function saveProfileDetails(admin, profile) {
  const result = await profileApi.update({ name: profile.name, email: profile.email });
  profiles = { ...profiles, [admin ? "admin" : "student"]: result.profile }; notify();
  return result.profile;
}
export function clearStudentProfileIfMatches() { return false; }
