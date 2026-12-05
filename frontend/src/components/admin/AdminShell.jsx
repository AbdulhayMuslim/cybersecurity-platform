"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { forwardRef, useLayoutEffect, useRef, useState } from "react";
import {
  BookOpen,
  ClipboardCheck,
  FileText,
  Layers3,
  LayoutDashboard,
  LogOut,
  Settings,
  Users,
  UserRound,
} from "lucide-react";
import ThemeSwitcher from "@/components/shared/ThemeSwitcher";
import AdminToaster from "@/components/admin/records/AdminToaster";

const navigation = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/courses", label: "Courses", icon: BookOpen },
  { href: "/admin/content", label: "Lessons", icon: FileText },
  { href: "/admin/quizzes", label: "Quizzes", icon: ClipboardCheck },
  { href: "/admin/students", label: "Students", icon: Users },
  { href: "/admin/learning-path", label: "Learning path", icon: Layers3 },
  { href: "/admin/settings", label: "Settings", icon: Settings },
  { href: "/admin/profile", label: "Profile", icon: UserRound },
];

const NavItem = forwardRef(function NavItem(
  { href, label, icon: Icon, active, signOut = false, compact = false, avatar = null },
  ref,
) {
  return (
    <Link
      ref={ref}
      href={href}
      aria-label={label}
      title={label}
      aria-current={active ? "page" : undefined}
      className={`group relative z-10 grid size-[clamp(1.75rem,9vw,2.5rem)] shrink-0 place-items-center rounded-full transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 ${compact ? "" : "sm:size-11"} sm:size-10 lg:size-12 ${signOut ? "text-muted hover:bg-red-500/10 hover:text-red-600 focus-visible:outline-red-500 dark:hover:bg-red-400/15 dark:hover:text-red-300" : active ? "text-white focus-visible:outline-brand-primary dark:text-white" : "text-muted hover:bg-brand-primary/10 hover:text-brand-primary focus-visible:outline-brand-primary dark:hover:bg-white/10 dark:hover:text-foreground"}`}
    >
      {avatar ? <Image src={avatar} alt="" width={48} height={48} unoptimized className="size-full scale-90 rounded-full border border-border object-cover dark:border-white/40" /> : <Icon
        className={`${signOut ? "-scale-x-100 " : ""}lg:size-6`}
        size={20}
        strokeWidth={active ? 2.3 : 1.9}
        aria-hidden="true"
      />}
      <span className="pointer-events-none absolute bottom-[calc(100%+0.75rem)] left-1/2 z-10 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-semibold tracking-wide text-foreground opacity-0 shadow-lg transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 sm:bottom-auto sm:left-[calc(100%+0.75rem)] sm:top-1/2 sm:-translate-x-1 sm:-translate-y-1/2 sm:group-hover:translate-x-0 sm:group-focus-visible:translate-x-0">
        {label}
      </span>
    </Link>
  );
});

export default function AdminShell({ children }) {
  const pathname = usePathname().replace(/\/+$/, "") || "/";
  const navRef = useRef(null);
  const itemRefs = useRef(new Map());
  const [indicator, setIndicator] = useState({ visible: false });
  const activeHref = navigation.find(({ href }) =>
    href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`),
  )?.href;

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useLayoutEffect(() => {
    const nav = navRef.current;
    const item = activeHref ? itemRefs.current.get(activeHref) : null;
    if (!nav || !item) {
      setIndicator({ visible: false });
      return;
    }

    const updateIndicator = () => {
      const navBox = nav.getBoundingClientRect();
      const itemBox = item.getBoundingClientRect();
      setIndicator({
        visible: true,
        left: itemBox.left - navBox.left + nav.scrollLeft,
        top: itemBox.top - navBox.top,
        width: itemBox.width,
        height: itemBox.height,
      });
    };

    updateIndicator();
    if (window.matchMedia("(max-width: 639px)").matches) {
      nav.scrollTo({ left: item.offsetLeft - nav.clientWidth / 2 + item.clientWidth / 2, behavior: "smooth" });
    }
    window.addEventListener("resize", updateIndicator);
    const observer = new ResizeObserver(updateIndicator);
    observer.observe(nav);
    observer.observe(item);
    return () => {
      window.removeEventListener("resize", updateIndicator);
      observer.disconnect();
    };
  }, [activeHref]);

  return (
    <div className="admin-dashboard-shell min-h-svh bg-background text-foreground">
      <AdminToaster />
      <div className="fixed bottom-2 left-1/2 z-50 w-[95vw] -translate-x-1/2 sm:w-auto sm:bottom-auto sm:left-4 sm:top-1/2 sm:translate-x-0 sm:-translate-y-1/2">
        <aside className="rounded-full border border-border bg-surface/95 p-1.5 shadow-[0_12px_40px_rgba(15,23,42,.14)] backdrop-blur-xl dark:shadow-[0_12px_40px_rgba(0,0,0,.4)] lg:p-2">
          <nav
            ref={navRef}
            aria-label="Admin navigation"
            className="relative flex w-full items-center gap-1 overflow-x-auto rounded-full [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:w-auto sm:flex-col sm:gap-1 sm:overflow-visible lg:gap-1.5"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute z-0 rounded-full bg-brand-primary shadow-[0_6px_18px_rgb(243_128_34_/.28)] transition-[left,top,width,height] duration-300 ease-out"
              style={{
                left: indicator.left,
                top: indicator.top,
                width: indicator.width,
                height: indicator.height,
                opacity: indicator.visible ? 1 : 0,
              }}
            />
            <div className="group relative z-10 shrink-0">
              <ThemeSwitcher bare />
              <span className="pointer-events-none absolute bottom-[calc(100%+0.75rem)] left-1/2 z-10 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-semibold tracking-wide text-foreground opacity-0 shadow-lg transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 sm:bottom-auto sm:left-[calc(100%+0.75rem)] sm:top-1/2 sm:-translate-x-1 sm:-translate-y-1/2 sm:group-hover:translate-x-0 sm:group-focus-visible:translate-x-0">
                Theme Toggle
              </span>
            </div>

            <span aria-hidden="true" className="mx-0.5 h-6 w-px shrink-0 bg-border sm:my-1 sm:h-px sm:w-6 lg:w-7" />

            {navigation.map(({ href, label, icon }) => (
              <NavItem
                ref={(node) => {
                  if (node) itemRefs.current.set(href, node);
                  else itemRefs.current.delete(href);
                }}
                key={href}
                href={href}
                label={label}
                icon={icon}
                avatar={href === "/admin/profile" ? "/assets/images/avatar.png" : null}
                active={activeHref === href}
              />
            ))}
            <span
              aria-hidden="true"
              className="mx-0.5 h-6 w-px shrink-0 bg-border sm:my-1 sm:h-px sm:w-6 lg:w-7"
            />
            <NavItem
              href="/login"
              label="Sign out"
              icon={LogOut}
              signOut
              compact
            />
          </nav>
        </aside>
      </div>
      <main className="mx-auto min-h-svh w-full max-w-360 min-w-0 px-4 pb-24 pt-12 sm:pb-8 sm:pl-24 sm:pr-4 lg:pl-28">
        {children}
      </main>
    </div>
  );
}
