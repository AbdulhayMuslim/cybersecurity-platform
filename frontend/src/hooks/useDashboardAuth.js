"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/services/api";
import { setActiveProfileUser } from "@/data/profileDetails";

export function useDashboardAuth(role) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState(null);
  useEffect(() => {
    let active = true;
    authApi.me().then(({ user }) => {
      if (!active) return;
      if (user.role !== role && !(role === "ADMIN" && user.role === "SUPER_ADMIN")) router.replace(user.role === "ADMIN" || user.role === "SUPER_ADMIN" ? "/admin" : "/dashboard");
      else { setActiveProfileUser(user); setUser(user); setReady(true); }
    }).catch(() => { if (active) router.replace("/login"); });
    return () => { active = false; };
  }, [role, router]);
  return { ready, user };
}

export function signOut() { authApi.logout().catch(() => {}); }
