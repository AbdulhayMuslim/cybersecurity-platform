"use client";

import AppButton from "@/components/shared/AppButton";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { BookOpen, FileText, Images, LayoutDashboard, LogOut, Menu, PanelLeftClose, PanelLeftOpen, Settings, Users, X } from "lucide-react";
import ThemeSwitcher, { headerActionTooltip, headerIconButton } from "@/components/shared/ThemeSwitcher";
import DashboardToaster from "@/components/shared/DashboardToaster";
import { lockPageScroll } from "@/components/shared/lockPageScroll";
import { useAdminProfileAvatar } from "@/data/adminProfileAvatar";
import { useProfileDetails } from "@/data/profileDetails";
import { signOut, useDashboardAuth } from "@/hooks/useDashboardAuth";

const navigation = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/courses", label: "Courses", icon: BookOpen },
  { href: "/admin/content", label: "Lessons", icon: FileText },
  { href: "/admin/students", label: "Students", icon: Users },
  { href: "/admin/admins", label: "Admins", icon: Users, superAdminOnly: true },
  { href: "/admin/media", label: "Media library", icon: Images },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

const sidebarStorageKey = "am-security-admin-sidebar-collapsed";
const sidebarChangeEvent = "adminsidebarchange";

function subscribeToSidebar(onChange) {
  window.addEventListener("storage", onChange);
  window.addEventListener(sidebarChangeEvent, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(sidebarChangeEvent, onChange);
  };
}

function getSidebarCollapsed() {
  return window.localStorage.getItem(sidebarStorageKey) === "true";
}

export default function AdminShell({ children }) {
  const avatar = useAdminProfileAvatar();
  const profile = useProfileDetails(true);
  const { ready, user } = useDashboardAuth("ADMIN");
  const router = useRouter();
  const pathname = usePathname();
  const normalized = pathname.replace(/\/+$/, "") || "/";
  const [menuOpen, setMenuOpen] = useState(false);
  const sidebarCollapsed = useSyncExternalStore(subscribeToSidebar, getSidebarCollapsed, () => false);
  const toggleSidebar = () => {
    window.localStorage.setItem(sidebarStorageKey, String(!sidebarCollapsed));
    window.dispatchEvent(new Event(sidebarChangeEvent));
  };
  useEffect(() => { window.scrollTo({ top: 0, behavior: "auto" }); }, [normalized]);
  useEffect(() => { if (ready && normalized.startsWith("/admin/admins") && user?.role !== "SUPER_ADMIN") router.replace("/admin"); }, [ready, normalized, user?.role, router]);
  useEffect(() => { if (menuOpen) return lockPageScroll(); }, [menuOpen]);

  const sidebar = <div className="flex h-full flex-col">
    <div className={`flex h-16 items-center justify-between gap-2 border-b border-border px-5 ${sidebarCollapsed ? "lg:justify-center lg:px-2" : ""}`}>
      <Link href="/" aria-label="AM Security home" className={sidebarCollapsed ? "lg:hidden" : ""}><Image src="/site logo.webp" alt="AM Security" width={150} height={29} className="h-auto w-36 object-contain" priority /></Link>
      <AppButton type="button" onClick={toggleSidebar} className={`hidden size-9 shrink-0 place-items-center rounded-xl border border-border bg-surface text-muted transition hover:border-brand-primary hover:bg-brand-primary/10 hover:text-brand-primary lg:grid ${sidebarCollapsed ? "lg:size-10 lg:border-0" : ""}`} aria-label={sidebarCollapsed ? "Expand admin sidebar" : "Collapse admin sidebar"} title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}>{sidebarCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}</AppButton>
      <AppButton type="button" onClick={() => setMenuOpen(false)} className="grid size-10 place-items-center rounded-xl border border-border text-muted lg:hidden" aria-label="Close admin menu"><X size={19} /></AppButton>
    </div>
    <nav className="min-w-0 flex-1 overflow-x-hidden overflow-y-auto px-3 py-5" aria-label="Admin navigation">
      <p className={`mb-3 px-3 text-xs font-semibold uppercase tracking-[.18em] text-muted ${sidebarCollapsed ? "lg:invisible" : ""}`}>Management</p>
      <div className="space-y-1.5">{navigation.filter((item) => !item.superAdminOnly || user?.role === "SUPER_ADMIN").map(({ href, label, icon: Icon }) => {
        const active = href === "/admin" ? normalized === href : normalized.startsWith(href);
        return <Link key={href} href={href} onClick={() => setMenuOpen(false)} aria-current={active ? "page" : undefined} title={sidebarCollapsed ? label : undefined} className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition ${sidebarCollapsed ? "lg:justify-center lg:px-0" : ""} ${active ? "bg-brand-primary text-white shadow-[0_8px_24px_rgb(243_128_34_/.2)]" : "text-muted hover:bg-brand-primary/10 hover:text-foreground"}`}><Icon size={19} className="shrink-0" /><span className={sidebarCollapsed ? "lg:sr-only" : ""}>{label}</span></Link>;
      })}</div>
    </nav>
    <div className="border-t border-border p-3"><Link href="/login" onClick={signOut} title={sidebarCollapsed ? "Sign out" : undefined} className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted hover:bg-red-500/10 hover:text-red-500 dark:hover:bg-red-400/20 dark:hover:text-red-300 ${sidebarCollapsed ? "lg:justify-center lg:px-0" : ""}`}><LogOut size={19} className="shrink-0" /><span className={sidebarCollapsed ? "lg:sr-only" : ""}>Sign out</span></Link></div>
  </div>;

  if (!ready || normalized.startsWith("/admin/admins") && user?.role !== "SUPER_ADMIN") return null;
  return <div className="min-h-svh bg-background text-foreground">
    <DashboardToaster />
    <aside className={`fixed inset-y-0 left-0 z-40 hidden w-64 overflow-hidden border-r border-border bg-gray-100 transition-[width] duration-300 dark:bg-gray-800 lg:block ${sidebarCollapsed ? "lg:w-16" : ""}`}>{sidebar}</aside>
    <AppButton type="button" aria-label="Close admin menu" onClick={() => setMenuOpen(false)} className={`fixed inset-0 z-40 bg-black/45 backdrop-blur-sm transition-opacity duration-200 ease-out motion-reduce:transition-none lg:hidden ${menuOpen ? "opacity-100" : "pointer-events-none opacity-0"}`} />
    <aside className={`fixed inset-y-0 left-0 z-50 w-[min(19rem,85vw)] border-r border-border bg-gray-100 shadow-2xl transition-transform duration-200 ease-out motion-reduce:transition-none dark:bg-gray-800 lg:hidden ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}>{sidebar}</aside>
    <div className={`pt-16 transition-[padding] duration-300 ${sidebarCollapsed ? "lg:pl-16" : "lg:pl-64"}`}>
      <header className={`fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-border bg-gray-100 px-3 py-2 backdrop-blur-xl transition-[left] duration-300 dark:border-white/10 dark:bg-gray-800 sm:px-6 lg:px-8 ${sidebarCollapsed ? "lg:left-16" : "lg:left-64"}`}>
        <div className="flex min-w-0 items-center gap-2 sm:gap-3"><AppButton type="button" onClick={() => setMenuOpen(true)} className="grid size-10 place-items-center rounded-xl border border-border bg-surface text-foreground lg:hidden" aria-label="Open admin menu"><Menu size={20} /></AppButton><p className="truncate font-display text-sm font-bold uppercase tracking-[.06em] sm:text-lg sm:tracking-[.08em]">Admin dashboard</p></div>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3"><ThemeSwitcher tooltip /><Link href="/admin/profile" aria-label="Open administrator profile" className={`${headerIconButton} group relative`}><Image src={avatar || "/assets/images/avatar.png"} alt="" width={24} height={24} unoptimized={Boolean(avatar)} className="size-6 scale-[1.5] rounded-full object-cover" /><span className={headerActionTooltip} aria-hidden="true">{profile.name || user?.name}</span></Link></div>
      </header>
      <main className="mx-auto w-full min-w-0 max-w-[90rem] px-3 pb-5 pt-5 sm:px-6 sm:pb-6 sm:pt-6 lg:px-8 lg:pb-8 lg:pt-4">{children}</main>
    </div>
  </div>;
}
