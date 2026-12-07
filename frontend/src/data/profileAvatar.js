"use client";
import { useSyncExternalStore } from "react";
import { profileApi } from "@/services/api";
const listeners = new Set();
let avatar = null;
let loading;
function notify() { listeners.forEach((listener) => listener()); }
export function refreshProfileAvatar() {
  loading ??= profileApi.get().then(({ profile }) => { if (profile.role === "STUDENT") { avatar = profile.avatarUrl; notify(); } }).finally(() => { loading = null; });
  return loading;
}
function subscribe(listener) {
  listeners.add(listener);
  refreshProfileAvatar().catch(() => {});
  return () => listeners.delete(listener);
}
export function useProfileAvatar() { return useSyncExternalStore(subscribe, () => avatar, () => null); }
export function applyProfileAvatar(nextAvatar) { avatar = nextAvatar; notify(); }
export async function setProfileAvatar(nextAvatar) {
  try { const { profile } = await profileApi.update({ avatarUrl: nextAvatar }); avatar = profile.avatarUrl; notify(); return true; }
  catch { return false; }
}
