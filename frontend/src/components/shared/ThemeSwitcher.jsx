"use client";

import { useState, useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

export default function ThemeSwitcher() {
  const theme = useSyncExternalStore(
    (onStoreChange) => {
      window.addEventListener("themechange", onStoreChange);
      return () => window.removeEventListener("themechange", onStoreChange);
    },
    () => (document.documentElement.classList.contains("dark") ? "dark" : "light"),
    () => "light",
  );
  const [hovered, setHovered] = useState(false);

  const toggleTheme = () => {
    const root = document.documentElement;
    const next = root.classList.contains("dark") ? "light" : "dark";
    root.classList.remove("light", "dark");
    root.classList.add(next);
    root.dataset.theme = next;
    root.style.colorScheme = next;
    localStorage.setItem("theme", next);
    localStorage.setItem("theme-bootstrap-mode", next);
    window.dispatchEvent(new Event("themechange"));
  };

  const isDark = theme === "dark";
  const colors = "border-border bg-surface text-muted hover:bg-brand-primary/10 hover:text-brand-primary dark:border-white/20 dark:bg-white/10";

  return (
    <button
      type="button"
      suppressHydrationWarning
      onClick={toggleTheme}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`grid size-10 shrink-0 cursor-pointer place-items-center rounded-full border p-0 font-normal outline-none transition-all duration-250 ${colors} ${hovered ? "-translate-y-px" : ""}`}
      aria-label="Toggle color theme"
      title="Toggle theme"
    >
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
