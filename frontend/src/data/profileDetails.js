"use client";

import { useSyncExternalStore } from "react";

const studentDefault = { name: "Alex Student", email: "alex@example.com" };
const adminDefault = { name: "AM Security Admin", email: "admin@amsecurity.com" };
const cache = new Map();
const eventName = "am-profile-details-updated";

function storageKey(admin) {
  return admin ? "am-security-admin-profile" : "am-security-profile";
}

function readProfile(admin) {
  const key = storageKey(admin);
  let raw = null;
  try { raw = window.localStorage.getItem(key); } catch { return admin ? adminDefault : studentDefault; }
  if (cache.get(key)?.raw === raw) return cache.get(key).profile;
  let profile = admin ? adminDefault : studentDefault;
  try {
    const saved = JSON.parse(raw || "null");
    if (saved && typeof saved.name === "string" && typeof saved.email === "string") {
      profile = { name: saved.name, email: saved.email };
    }
  } catch { /* Ignore invalid saved data. */ }
  cache.set(key, { raw, profile });
  return profile;
}

function subscribe(listener) {
  window.addEventListener("storage", listener);
  window.addEventListener(eventName, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(eventName, listener);
  };
}

export function useProfileDetails(admin = false) {
  return useSyncExternalStore(subscribe, () => readProfile(admin), () => admin ? adminDefault : studentDefault);
}

export function profileFirstName(name, fallback) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return words.length >= 3 ? words.slice(0, 2).join(" ") : words[0] || fallback;
}

export function saveProfileDetails(admin, profile) {
  window.localStorage.setItem(storageKey(admin), JSON.stringify(profile));
  window.dispatchEvent(new Event(eventName));
}

export function clearStudentProfileIfMatches(email) {
  const profile = readProfile(false);
  if (profile.email.toLowerCase() !== email?.toLowerCase()) return false;
  window.localStorage.removeItem(storageKey(false));
  window.dispatchEvent(new Event(eventName));
  return true;
}
