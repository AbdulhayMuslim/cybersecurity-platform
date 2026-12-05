"use client";

import { useSyncExternalStore } from "react";

const storageKey = "am-security-profile-avatar";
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

export function useProfileAvatar() {
  return useSyncExternalStore(subscribe, getAvatar, () => null);
}

export function setProfileAvatar(nextAvatar) {
  try {
    if (nextAvatar) window.localStorage.setItem(storageKey, nextAvatar);
    else window.localStorage.removeItem(storageKey);
  } catch { return false; }
  avatar = nextAvatar;
  initialized = true;
  notify();
  return true;
}
