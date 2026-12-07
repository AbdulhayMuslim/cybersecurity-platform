"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authApi, subscribeToAuthChanges } from "@/services/api";
import { refreshProfileDetails, setActiveProfileUser } from "@/data/profileDetails";

export function useDashboardAuth(role) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState(null);
  useEffect(() => {
    let active = true;
    let checking = null;
    let recheck = false;
    const check = () => {
      if (checking) { recheck = true; return checking; }
      checking = authApi.me().then(({ user: currentUser }) => {
        if (!active) return;
        if (currentUser.role !== role && !(role === "ADMIN" && currentUser.role === "SUPER_ADMIN")) {
          setReady(false);
          router.replace(currentUser.role === "ADMIN" || currentUser.role === "SUPER_ADMIN" ? "/admin" : "/dashboard");
          return;
        }
        setActiveProfileUser(currentUser);
        setUser(currentUser);
        setReady(true);
        refreshProfileDetails().catch(() => {});
      }).catch(() => {
        if (!active) return;
        setReady(false);
        router.replace("/login");
      }).finally(() => {
        checking = null;
        if (active && recheck) { recheck = false; check(); }
      });
      return checking;
    };
    const checkWhenVisible = () => { if (!document.hidden) check(); };
    const checkAfterAuthChange = () => { setReady(false); check(); };
    check();
    window.addEventListener("focus", checkWhenVisible);
    document.addEventListener("visibilitychange", checkWhenVisible);
    const unsubscribe = subscribeToAuthChanges(checkAfterAuthChange);
    return () => {
      active = false;
      window.removeEventListener("focus", checkWhenVisible);
      document.removeEventListener("visibilitychange", checkWhenVisible);
      unsubscribe();
    };
  }, [role, router]);
  return { ready, user };
}

export function signOut() { authApi.logout().catch(() => {}); }
