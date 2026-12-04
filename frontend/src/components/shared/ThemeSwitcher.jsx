"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

export const headerIconButton = "grid size-10 shrink-0 place-items-center rounded-full border border-border bg-surface p-0 text-muted outline-none transition hover:-translate-y-px hover:border-brand-primary hover:bg-brand-primary/10 hover:text-brand-primary focus-visible:border-brand-primary active:scale-[.97]";

export default function ThemeSwitcher({ bare = false }) {
  const theme = useSyncExternalStore(
    (onStoreChange) => {
      window.addEventListener("themechange", onStoreChange);
      return () => window.removeEventListener("themechange", onStoreChange);
    },
    () => (document.documentElement.classList.contains("dark") ? "dark" : "light"),
    () => "light",
  );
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
  return (
    <button
      type="button"
      suppressHydrationWarning
      onClick={toggleTheme}
      className={`${bare ? "grid size-10 shrink-0 place-items-center rounded-full p-0 text-muted outline-none transition hover:-translate-y-px hover:bg-brand-primary/10 hover:text-brand-primary focus-visible:text-brand-primary active:scale-[.97]" : `${headerIconButton} dark:border-white/20 dark:bg-white/10`} cursor-pointer font-normal`}
      aria-label="Toggle color theme"
      title={bare ? undefined : "Toggle theme"}
    >
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
