"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  BookOpen,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  TrendingUp,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import ThemeSwitcher from "@/components/shared/ThemeSwitcher";

const navigation = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/lessons", label: "My lessons", icon: BookOpen },
  { href: "/dashboard/progress", label: "Progress", icon: TrendingUp },
  { href: "/dashboard/achievements", label: "Achievements", icon: Award },
  { href: "/dashboard/profile", label: "Profile", icon: UserRound },
];

export default function DashboardShell({ children }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const close = (event) => event.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [menuOpen]);

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-20 items-center justify-between border-b border-border px-5">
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
          className="grid size-10 place-items-center rounded-xl border border-border text-muted hover:text-foreground lg:hidden"
          onClick={() => setMenuOpen(false)}
          aria-label="Close dashboard menu"
        >
          <X size={19} />
        </button>
      </div>

      <nav className="flex-1 space-y-1.5 px-3 py-6" aria-label="Dashboard navigation">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-[.18em] text-muted">
          Learning space
        </p>
        {navigation.map(({ href, label, icon: Icon }) => {
          const active = href === "/dashboard" ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMenuOpen(false)}
              className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition ${
                active
                  ? "bg-brand-primary text-white shadow-[0_8px_24px_rgb(0_145_222_/.22)] dark:text-brand-contrast"
                  : "text-muted hover:bg-brand-primary/10 hover:text-foreground"
              }`}
            >
              <Icon size={19} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-3">
        <div className="mb-3 rounded-2xl bg-brand-secondary/10 p-4">
          <div className="flex items-center gap-2 font-display text-sm font-bold">
            <ShieldCheck size={18} className="text-brand-secondary" /> Security streak
          </div>
          <p className="mt-2 text-xs leading-5 text-muted">You have trained 5 days in a row.</p>
        </div>
        <Link
          href="/login"
          className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted hover:bg-red-500/10 hover:text-red-500"
        >
          <LogOut size={19} /> Sign out
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-svh bg-background text-foreground">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-border bg-surface lg:block">
        {sidebar}
      </aside>

      <button
        type="button"
        aria-label="Close dashboard menu"
        onClick={() => setMenuOpen(false)}
        className={`fixed inset-0 z-40 bg-black/45 backdrop-blur-sm transition lg:hidden ${menuOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[min(19rem,85vw)] border-r border-border bg-surface shadow-2xl transition-transform lg:hidden ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        {sidebar}
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-border bg-background/85 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="grid size-10 place-items-center rounded-xl border border-border bg-surface text-foreground lg:hidden"
              aria-label="Open dashboard menu"
            >
              <Menu size={20} />
            </button>
            <div>
              <p className="font-display text-base font-bold sm:text-lg">Student dashboard</p>
              <p className="hidden text-xs text-muted sm:block">Learn, practice, and track your growth.</p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeSwitcher />
            <Link
              href="/dashboard/profile"
              className="flex items-center gap-3 rounded-full border border-border bg-surface p-1.5 pr-3 hover:border-brand-primary"
            >
              <span className="grid size-8 place-items-center rounded-full bg-brand-primary text-sm font-bold text-white dark:text-brand-contrast">
                AS
              </span>
              <span className="hidden text-left sm:block">
                <span className="block text-xs font-semibold">Alex Student</span>
                <span className="block text-[.6875rem] text-muted">Level 4</span>
              </span>
            </Link>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[90rem] p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
