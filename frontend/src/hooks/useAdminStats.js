"use client";
import { useEffect, useState } from "react";
import { api } from "@/services/api";
export function useAdminStats() {
  const [stats, setStats] = useState({ students: 0, dailyActive: 0, averageQuizScore: null, completion: {} });
  useEffect(() => {
    const refresh = () => api("/admin/stats").then(setStats).catch(() => {});
    refresh(); window.addEventListener("admin-records-catalog-change", refresh);
    const timer = window.setInterval(() => { if (!document.hidden) refresh(); }, 4000);
    window.addEventListener("focus", refresh);
    return () => { window.removeEventListener("admin-records-catalog-change", refresh); window.removeEventListener("focus", refresh); window.clearInterval(timer); };
  }, []);
  return stats;
}
