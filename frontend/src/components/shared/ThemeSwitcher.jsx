"use client";

import AppButton from "@/components/shared/AppButton";


import { Moon, Sun } from "lucide-react";
import { learningRailTooltip } from "@/components/student/learningStyles";

export const headerIconButton = "grid size-10 shrink-0 place-items-center rounded-full border border-border bg-surface p-0 text-muted outline-none transition hover:-translate-y-px hover:border-brand-primary hover:bg-brand-primary/10 hover:text-brand-primary focus-visible:border-brand-primary focus-visible:shadow-[0_0_0_2px_#0091DE] active:scale-[.97]";
export const headerActionTooltip = "pointer-events-none absolute right-0 top-[calc(100%+0.6rem)] z-50 translate-y-1 whitespace-nowrap rounded-lg border border-border bg-surface px-3 py-2 text-xs font-semibold text-foreground opacity-0 shadow-lg transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100";

export default function ThemeSwitcher({ bare = false, lesson = false, tooltip = false }) {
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

  return (
    <AppButton
      type="button"
      suppressHydrationWarning
      onClick={toggleTheme}
      className={`${lesson ? "group/rail relative grid size-10 shrink-0 place-items-center rounded-full border border-border bg-surface p-0 text-muted transition-colors hover:text-brand-primary focus-visible:shadow-[0_0_0_2px_#0091DE] " : bare ? "grid size-[clamp(1.75rem,9vw,2.5rem)] shrink-0 place-items-center rounded-full p-0 text-muted outline-none transition hover:-translate-y-px hover:bg-brand-primary/10 hover:text-brand-primary focus-visible:text-brand-primary focus-visible:shadow-[0_0_0_2px_#0091DE] active:scale-[.97] sm:size-10 lg:size-12" : `${headerIconButton} dark:border-white/20 dark:bg-white/10`} ${tooltip ? "group relative" : ""} cursor-pointer font-normal`}
      aria-label="Toggle color theme"
      title={bare || lesson || tooltip ? undefined : "Toggle theme"}
    >
      <span className="dark:hidden" aria-hidden="true"><Moon size={18} className={bare ? "lg:size-6" : undefined} /></span>
      <span className="hidden dark:inline-flex" aria-hidden="true"><Sun size={18} className={bare ? "lg:size-6" : undefined} /></span>
      {lesson && <span className={learningRailTooltip} aria-hidden="true">Toggle theme</span>}
      {tooltip && <span className={headerActionTooltip} aria-hidden="true">Theme Toggle</span>}
    </AppButton>
  );
}
