"use client";


import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { forwardRef, useLayoutEffect, useRef, useState } from "react";
import {
  BookOpen,
  LibraryBig,
  LayoutDashboard,
  LogOut,
  Settings,
  TrendingUp,
  UserRound,
} from "lucide-react";
import ThemeSwitcher from "@/components/shared/ThemeSwitcher";
import DashboardToaster from "@/components/shared/DashboardToaster";
import { useProfileAvatar } from "@/data/profileAvatar";
import { useDashboardAuth } from "@/hooks/useDashboardAuth";
import { loadStudentCatalog } from "@/data/studentLearning";
import { refreshProgress } from "@/data/learningProgress";
import { refreshProfileDetails } from "@/data/profileDetails";
import { refreshProfileAvatar } from "@/data/profileAvatar";

const navigation = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/courses", label: "Courses", icon: LibraryBig },
  { href: "/dashboard/lessons", label: "Lessons", icon: BookOpen },
  { href: "/dashboard/progress", label: "Progress", icon: TrendingUp },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
  { href: "/dashboard/profile", label: "Profile", icon: UserRound },
];

const NavItem = forwardRef(function NavItem(
  { href, label, icon: Icon, active, signOut = false, compact = false, avatar = null },
  ref,
) {
  return (
    <Link
      ref={ref}
      href={href}
      onClick={signOut ? () => { import("@/services/api").then(({ authApi }) => authApi.logout().catch(() => {})); } : undefined}
      aria-label={label}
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

export default function DashboardShell({ children }) {
  const router = useRouter();
  const avatar = useProfileAvatar();
  const { ready } = useDashboardAuth("STUDENT");
  const [catalogReady, setCatalogReady] = useState(false);
  useLayoutEffect(() => {
    if (!ready) return;
    let active = true;
    Promise.all([loadStudentCatalog(), refreshProgress(), refreshProfileDetails(), refreshProfileAvatar()])
      .then(() => { if (active) setCatalogReady(true); })
      .catch(() => { if (active) setCatalogReady(false); });
    return () => { active = false; };
  }, [ready]);
  useLayoutEffect(() => {
    if (!ready || !catalogReady) return;
    const refresh = () => loadStudentCatalog(true).then(({ changed }) => { if (changed) router.refresh(); }).catch(() => {});
    const timer = window.setInterval(() => { if (!document.hidden) refresh(); }, 4000);
    window.addEventListener("focus", refresh);
    return () => { window.clearInterval(timer); window.removeEventListener("focus", refresh); };
  }, [ready, catalogReady, router]);
  const pathname = usePathname().replace(/\/+$/, "") || "/";
  const navRef = useRef(null);
  const itemRefs = useRef(new Map());
  const [indicator, setIndicator] = useState({ visible: false });
  const activeHref = navigation.find(({ href }) =>
    href === "/dashboard" ? pathname === href : pathname.startsWith(href),
  )?.href;

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useLayoutEffect(() => {
    const nav = navRef.current;
    const item = activeHref ? itemRefs.current.get(activeHref) : null;
    if (!nav || !item) return;

    const updateIndicator = () => {
      const navBox = nav.getBoundingClientRect();
      const itemBox = item.getBoundingClientRect();
      setIndicator({
        visible: true,
        left: itemBox.left - navBox.left,
        top: itemBox.top - navBox.top,
        width: itemBox.width,
        height: itemBox.height,
      });
    };

    updateIndicator();
    window.addEventListener("resize", updateIndicator);
    const observer = new ResizeObserver(updateIndicator);
    observer.observe(nav);
    observer.observe(item);
    return () => {
      window.removeEventListener("resize", updateIndicator);
      observer.disconnect();
    };
  }, [activeHref]);

  if (!ready || !catalogReady) return null;

  if (/^\/dashboard\/lessons\/[^/]+\/[^/]+(?:\/quiz(?:\/[^/]+)?)?$/.test(pathname)) {
    return <main className="h-svh overflow-hidden bg-background text-foreground">{children}</main>;
  }

  return (
    <div className="student-dashboard-shell min-h-svh bg-background text-foreground">
      <DashboardToaster />
      <div className="fixed bottom-2 left-1/2 z-50 flex -translate-x-1/2 flex-col items-center sm:bottom-auto sm:left-4 sm:top-1/2 sm:translate-x-0 sm:-translate-y-1/2">
        <aside className="w-[95vw] max-w-[95vw] rounded-full border border-border bg-surface/95 p-1.5 shadow-[0_12px_40px_rgba(15,23,42,.14)] backdrop-blur-xl dark:shadow-[0_12px_40px_rgba(0,0,0,.4)] sm:w-max sm:max-w-[calc(100vw-2rem)] lg:p-2">
          <nav
            ref={navRef}
            aria-label="Student navigation"
            className="relative flex w-full items-center justify-between gap-0 sm:w-auto sm:flex-col sm:gap-1 lg:gap-1.5"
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
            <div className="group relative z-10">
              <ThemeSwitcher bare />
              <span className="pointer-events-none absolute bottom-[calc(100%+0.75rem)] left-1/2 z-10 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-semibold tracking-wide text-foreground opacity-0 shadow-lg transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 sm:bottom-auto sm:left-[calc(100%+0.75rem)] sm:top-1/2 sm:-translate-x-1 sm:-translate-y-1/2 sm:group-hover:translate-x-0 sm:group-focus-visible:translate-x-0">
                Theme Toggle
              </span>
            </div>

            <span aria-hidden="true" className="mx-0.5 h-6 w-px bg-border sm:my-1 sm:h-px sm:w-6 lg:w-7" />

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
                avatar={href === "/dashboard/profile" ? avatar : null}
                active={
                  href === "/dashboard"
                    ? pathname === href
                    : pathname.startsWith(href)
                }
              />
            ))}
            <span
              aria-hidden="true"
              className="mx-0.5 h-6 w-px bg-border sm:my-1 sm:h-px sm:w-6 lg:w-7"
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
