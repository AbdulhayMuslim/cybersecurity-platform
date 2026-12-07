"use client";
import { useSyncExternalStore } from "react";
import { profileApi } from "@/services/api";
const defaults = { student: { name: "", email: "" }, admin: { name: "", email: "" } };
const listeners = new Set();
let profiles = { ...defaults };
let loading;
let activeUserId = null;
function notify() { listeners.forEach((listener) => listener()); }
export function setActiveProfileUser(user) {
  if (activeUserId === user.id) return;
  activeUserId = user.id;
  profiles = { ...defaults };
  loading = null;
  notify();
}
export function refreshProfileDetails() {
  if (loading) return loading;
  const requestedUserId = activeUserId;
  const request = profileApi.get().then(({ profile }) => { if (requestedUserId !== activeUserId || requestedUserId && profile.id !== requestedUserId) return; profiles = { ...profiles, [profile.role === "ADMIN" || profile.role === "SUPER_ADMIN" ? "admin" : "student"]: { ...profile, email: profile.pendingEmail || profile.email } }; notify(); });
  const settled = request.finally(() => { if (loading === settled) loading = null; });
  loading = settled;
  return loading;
}
function subscribe(listener) { listeners.add(listener); refreshProfileDetails().catch(() => {}); return () => listeners.delete(listener); }
export function useProfileDetails(admin = false) { return useSyncExternalStore(subscribe, () => profiles[admin ? "admin" : "student"], () => defaults[admin ? "admin" : "student"]); }
export function profileFirstName(name, fallback) { const words = name.trim().split(/\s+/).filter(Boolean); return words.length >= 3 ? words.slice(0, 2).join(" ") : words[0] || fallback; }
export async function saveProfileDetails(admin, profile, avatarUrl) {
  const result = await profileApi.update({ name: profile.name, email: profile.email, ...(avatarUrl !== undefined ? { avatarUrl } : {}) });
  profiles = { ...profiles, [admin ? "admin" : "student"]: { ...result.profile, email: result.profile.pendingEmail || result.profile.email } }; notify();
  return result.profile;
}
export async function requestProfileVerification() { return profileApi.requestVerification(); }
export function clearStudentProfileIfMatches() { return false; }
