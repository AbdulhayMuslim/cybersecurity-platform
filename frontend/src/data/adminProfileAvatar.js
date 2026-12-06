"use client";

import { useSyncExternalStore } from "react";

const storageKey = "am-security-admin-profile-avatar";
const listeners = new Set();
let avatar = null;
let initialized = false;

function getAvatar() {
  if (!initialized && typeof window !== "undefined") {
    try { avatar = window.localStorage.getItem(storageKey); } catch { avatar = null; }
    initialized = true;
  }
  return avatar;
}

function notify() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  const onStorage = (event) => {
    if (event.key !== storageKey) return;
    avatar = event.newValue;
    initialized = true;
    notify();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useAdminProfileAvatar() {
  return useSyncExternalStore(subscribe, getAvatar, () => null);
}

export function setAdminProfileAvatar(nextAvatar) {
  try {
    if (nextAvatar) window.localStorage.setItem(storageKey, nextAvatar);
    else window.localStorage.removeItem(storageKey);
  } catch { return false; }
  avatar = nextAvatar;
  initialized = true;
  notify();
  return true;
}
