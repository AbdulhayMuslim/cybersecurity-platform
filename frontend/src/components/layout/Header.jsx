"use client";

import AppButton from "@/components/shared/AppButton";

import Image from "next/image";
import { Menu, UserRound, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import ThemeSwitcher, { headerActionTooltip } from "@/components/shared/ThemeSwitcher";
import { lockPageScroll } from "@/components/shared/lockPageScroll";
import NavMenu from "./NavMenu";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const unlockPage = lockPageScroll();
    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      unlockPage();
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="flex h-16 w-full items-center justify-between overflow-visible rounded-none border border-t-0 border-white/60 bg-[linear-gradient(115deg,rgb(255_255_255_/.48),rgb(255_255_255_/.13)_46%,rgb(255_255_255_/.38)),color-mix(in_srgb,var(--page-bg)_38%,transparent)] px-3 shadow-[0_10px_36px_rgb(20_20_20_/.055),inset_0_-1px_0_rgb(255_255_255_/.22)] backdrop-blur-[32px] backdrop-saturate-[2.05] sm:px-5 md:px-8 dark:border-white/15 dark:bg-[linear-gradient(110deg,rgb(255_255_255_/.09),rgb(10_10_10_/.34)_48%,rgb(255_255_255_/.055))] dark:shadow-[0_12px_36px_rgb(0_0_0_/.42),0_2px_8px_rgb(0_0_0_/.24)]">
        <a href="#top" onClick={() => setMenuOpen(false)} className="group flex shrink-0 items-center gap-2.5">
          <Image src="/site logo.webp" alt="AM Security" width={150} height={29} priority className="h-auto w-32 object-contain sm:w-36" />
        </a>

        <NavMenu />

        <div className="flex items-center gap-2">
          <ThemeSwitcher tooltip />
          <a href="/login" className="hidden h-10 items-center rounded-full bg-foreground px-5 text-sm font-medium text-background shadow-lg transition hover:-translate-y-0.5 xl:inline-flex">Start training</a>
          <a href="/login" aria-label="Open profile" className="group relative grid size-10 place-items-center rounded-full border border-border bg-surface text-foreground transition hover:bg-brand-primary/10 hover:text-brand-primary dark:border-white/20 dark:bg-white/10"><UserRound size={17} /><span className={headerActionTooltip} aria-hidden="true">Profile</span></a>
          <AppButton ref={menuButtonRef} type="button" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen} aria-controls="responsive-navigation" onClick={() => setMenuOpen((open) => !open)} className="relative grid size-10 place-items-center rounded-full border border-border bg-surface text-foreground transition hover:bg-brand-primary/10 hover:text-brand-primary dark:border-white/20 dark:bg-white/10 lg:hidden">
            <Menu size={19} aria-hidden="true" className={`absolute transition-all duration-300 ease-out motion-reduce:transition-none ${menuOpen ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100"}`} />
            <X size={19} aria-hidden="true" className={`absolute transition-all duration-300 ease-out motion-reduce:transition-none ${menuOpen ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0"}`} />
          </AppButton>
        </div>
      </div>

      <AppButton type="button" tabIndex={menuOpen ? 0 : -1} aria-label="Close navigation menu" onClick={() => setMenuOpen(false)} className={`fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] transition-opacity duration-300 ease-out motion-reduce:transition-none lg:hidden ${menuOpen ? "opacity-100" : "pointer-events-none opacity-0"}`} />
      <div id="responsive-navigation" inert={!menuOpen} className={`fixed inset-y-0 left-0 z-50 grid w-3/4 grid-rows-[auto_1fr] border-r border-border bg-surface p-5 shadow-[0_20px_60px_rgb(15_23_42_/.16)] transition-transform duration-300 ease-out motion-reduce:transition-none dark:border-white/15 dark:bg-surface dark:shadow-[0_20px_60px_rgb(0_0_0_/.4)] md:w-1/2 lg:hidden ${menuOpen ? "translate-x-0" : "pointer-events-none -translate-x-full"}`}>
        <div className="mb-5 flex items-center justify-between border-b border-foreground/10 pb-4">
          <a href="#top" onClick={() => setMenuOpen(false)} className="flex justify-start">
            <Image src="/site logo.webp" alt="AM Security" width={150} height={29} className="h-7 w-auto object-contain md:h-8" />
          </a>
          <AppButton type="button" aria-label="Close navigation menu" onClick={() => { setMenuOpen(false); menuButtonRef.current?.focus(); }} className="grid size-9 place-items-center rounded-xl border border-border text-foreground transition hover:border-brand-primary hover:text-brand-primary md:size-10">
            <X size={17} aria-hidden="true" />
          </AppButton>
        </div>
        <nav aria-label="Mobile navigation" className="min-h-0 w-full overflow-y-auto overscroll-contain pb-2">
          <NavMenu variant="compact" onNavigate={() => setMenuOpen(false)} />
          <a href="/login" onClick={() => setMenuOpen(false)} className="mt-3 flex h-11 items-center justify-center rounded-xl bg-foreground px-5 text-sm font-medium text-background shadow-lg transition hover:-translate-y-0.5">Start training</a>
        </nav>
      </div>
    </header>
  );
}
