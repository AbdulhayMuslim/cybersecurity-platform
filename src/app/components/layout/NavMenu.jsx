"use client";

import {
  GraduationCap,
  House,
  KeyRound,
  Network,
  ShieldAlert,
} from "lucide-react";
import useActiveSection from "../../shared/hooks/useActiveSection";

const navigationItems = [
  ["#top", "Home", House],
  ["#phishing", "Phishing", ShieldAlert],
  ["#passwords", "Passwords", KeyRound],
  ["#network", "Networks", Network],
  ["#training", "Training", GraduationCap],
];

export default function NavMenu({ variant = "desktop", onNavigate }) {
  const isCompact = variant === "compact";
  const activeSection = useActiveSection(navigationItems.map(([href]) => href.slice(1)));

  return (
    <nav
      className={isCompact ? "grid gap-1" : "hidden items-center gap-1 lg:flex"}
      aria-label="Primary navigation"
    >
      {navigationItems.map(([href, label, Icon]) => (
        <a
          key={href}
          href={href}
          onClick={onNavigate}
          aria-current={activeSection === href.slice(1) ? "location" : undefined}
          className={`${isCompact
            ? "group flex min-h-12 items-center justify-start rounded-xl px-3 py-3 text-sm font-medium text-muted transition hover:bg-brand-primary/10 hover:text-brand-primary"
            : "group rounded-full px-3 py-2 text-sm font-medium text-muted transition hover:text-brand-primary"} ${activeSection === href.slice(1) ? "text-brand-primary" : ""}`}
        >
          <span className={`relative inline-flex items-center gap-2 after:pointer-events-none after:absolute after:inset-x-0 after:-bottom-1.5 after:h-0.5 after:origin-right after:scale-x-0 after:rounded-full after:bg-brand-primary after:transition-transform after:duration-300 after:ease-[cubic-bezier(.22,1,.36,1)] group-hover:after:origin-left group-hover:after:scale-x-100 group-focus-visible:after:origin-left group-focus-visible:after:scale-x-100 ${activeSection === href.slice(1) ? "after:origin-left after:scale-x-100" : ""}`}>
            <Icon size={16} aria-hidden="true" />
            {label}
          </span>
        </a>
      ))}
    </nav>
  );
}
