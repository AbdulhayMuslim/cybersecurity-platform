"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/services/api";

export function useDashboardAuth(role) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let active = true;
    authApi.me().then(({ user }) => {
      if (!active) return;
      if (user.role !== role) router.replace(user.role === "ADMIN" ? "/admin" : "/dashboard");
      else setReady(true);
    }).catch(() => { if (active) router.replace("/login"); });
    return () => { active = false; };
  }, [role, router]);
  return ready;
}

export function signOut() { authApi.logout().catch(() => {}); }
