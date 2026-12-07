"use client";
import { useSyncExternalStore } from "react";
import { profileApi } from "@/services/api";
const listeners = new Set();
let avatar = null;
let loading;
function notify() { listeners.forEach((listener) => listener()); }
function subscribe(listener) {
  listeners.add(listener);
  loading ??= profileApi.get().then(({ profile }) => { if (profile.role === "ADMIN") { avatar = profile.avatarUrl; notify(); } }).finally(() => { loading = null; });
  loading.catch(() => {});
  return () => listeners.delete(listener);
}
export function useAdminProfileAvatar() { return useSyncExternalStore(subscribe, () => avatar, () => null); }
export async function setAdminProfileAvatar(nextAvatar) {
  try { const { profile } = await profileApi.update({ avatarUrl: nextAvatar }); avatar = profile.avatarUrl; notify(); return true; }
  catch { return false; }
}
