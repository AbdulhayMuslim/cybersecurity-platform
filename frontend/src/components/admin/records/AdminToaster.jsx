"use client";

import { useSyncExternalStore } from "react";
import { Toaster } from "sonner";
import "./AdminToaster.css";

export default function AdminToaster() {
  const theme = useSyncExternalStore((callback) => { window.addEventListener("themechange", callback); return () => window.removeEventListener("themechange", callback); }, () => document.documentElement.classList.contains("dark") ? "dark" : "light", () => "light");
  return <Toaster theme={theme} position="top-right" dir="ltr" offset={{ top: "5rem", right: "1rem" }} mobileOffset={{ top: "4.75rem", right: ".75rem" }} richColors closeButton expand={false} visibleToasts={5} duration={4000} toastOptions={{ style: { borderRadius: "12px" } }} />;
}
