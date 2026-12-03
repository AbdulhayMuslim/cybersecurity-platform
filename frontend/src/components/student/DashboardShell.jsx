"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  BookOpen,
  Flame,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  TrendingUp,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import ThemeSwitcher, { headerIconButton } from "@/components/shared/ThemeSwitcher";

const navigation = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/lessons", label: "My lessons", icon: BookOpen },
  { href: "/dashboard/progress", label: "Progress", icon: TrendingUp },
  { href: "/dashboard/achievements", label: "Achievements", icon: Award },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export default function DashboardShell({ children }) {
  const pathname = usePathname();
  const normalizedPathname = pathname.replace(/\/+$/, "") || "/";
  const [menuOpen, setMenuOpen] = useState(false);
  const [studentName, setStudentName] = useState(() => {
    if (typeof window === "undefined") return "Alex Student";
    try {
      const stored = window.localStorage.getItem("am-security-profile");
      return stored ? JSON.parse(stored).name || "Alex Student" : "Alex Student";
    } catch { return "Alex Student"; }
  });

  useEffect(() => {
    const updateName = (event) => setStudentName(event.detail?.name || "Alex Student");
    window.addEventListener("am-profile-updated", updateName);
    return () => window.removeEventListener("am-profile-updated", updateName);
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const close = (event) => event.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [menuOpen]);

  useEffect(() => {
    if (window.matchMedia("(max-width: 1023px)").matches) {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    }
  }, [normalizedPathname]);

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-border px-5">
        <Link href="/" aria-label="AM Security home">
          <Image
            src="/site logo.webp"
            alt="AM Security"
            width={150}
            height={29}
            className="h-auto w-36 object-contain"
            priority
          />
        </Link>
        <button
          type="button"
          className="grid size-10 place-items-center rounded-xl border border-border text-muted transition-colors duration-200 hover:text-foreground lg:hidden"
          onClick={() => setMenuOpen(false)}
          aria-label="Close dashboard menu"
        >
          <X size={19} />
        </button>
      </div>

      <nav className="flex-1 space-y-1.5 px-3 py-5" aria-label="Dashboard navigation">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-[.18em] text-muted">
          Learning space
        </p>
        {navigation.map(({ href, label, icon: Icon }) => {
          const active = href === "/dashboard"
            ? normalizedPathname === href
            : normalizedPathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMenuOpen(false)}
              className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition ${
                active
                  ? "bg-brand-primary text-white shadow-[0_8px_24px_rgb(0_145_222_/.22)] dark:text-brand-contrast"
                  : "text-muted transition-colors duration-200 hover:bg-brand-primary/10 hover:text-foreground"
              }`}
            >
              <Icon size={19} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-3">
        <Link
          href="/login"
          className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted transition-colors duration-200 hover:bg-red-500/10 hover:text-red-500"
        >
          <LogOut size={19} /> Sign out
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-svh bg-background text-foreground">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-border bg-gray-100 dark:border-white/10 dark:bg-gray-800 lg:block">
        {sidebar}
      </aside>

      <button
        type="button"
        aria-label="Close dashboard menu"
        onClick={() => setMenuOpen(false)}
        className={`fixed inset-0 z-40 bg-black/45 backdrop-blur-sm transition lg:hidden ${menuOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[min(19rem,85vw)] border-r border-border bg-gray-100 shadow-2xl transition-transform dark:border-white/10 dark:bg-gray-800 lg:hidden ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        {sidebar}
      </aside>

      <div className="pt-16 lg:pl-64">
        <header className="fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-border bg-gray-100 px-3 py-2 backdrop-blur-xl dark:border-white/10 dark:bg-gray-800 sm:px-6 lg:left-64 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="grid size-10 place-items-center rounded-xl border border-border bg-surface text-foreground lg:hidden"
              aria-label="Open dashboard menu"
            >
              <Menu size={20} />
            </button>
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold uppercase tracking-[.06em] sm:text-lg sm:tracking-[.08em]">Student dashboard</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
            <div className="flex h-10 items-center gap-1.5 rounded-full bg-brand-primary/10 px-2.5 text-xs font-bold text-brand-primary sm:gap-2 sm:px-3">
              <Flame size={16} />
              <span className="hidden sm:inline">5 day streak</span>
              <span className="sm:hidden">5d</span>
            </div>
            <ThemeSwitcher />
            <Link
              href="/dashboard/profile"
              aria-label={`Open profile for ${studentName}`}
              className={`${headerIconButton} group relative`}
            >
              <Image
                src="/assets/images/avatar.png"
                alt=""
                width={24}
                height={24}
                className="size-6 scale-[1.5] rounded-full object-contain"
              />
              <span className="pointer-events-none absolute right-0 top-[calc(100%+0.6rem)] z-50 translate-y-1 whitespace-nowrap rounded-lg border border-border bg-surface px-3 py-2 text-xs font-semibold text-foreground opacity-0 shadow-lg transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                {studentName}
              </span>
            </Link>
          </div>
        </header>
        <main className="mx-auto w-full min-w-0 max-w-[90rem] px-3 pb-5 pt-5 sm:px-6 sm:pb-6 sm:pt-6 lg:px-8 lg:pb-8 lg:pt-4">{children}</main>
      </div>
    </div>
  );
}
