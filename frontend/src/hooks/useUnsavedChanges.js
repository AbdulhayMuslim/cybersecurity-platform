"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export default function useUnsavedChanges(dirty) {
  const router = useRouter();
  const [destination, setDestination] = useState(null);
  const dirtyRef = useRef(dirty);
  const allowRef = useRef(false);
  const backRef = useRef(false);
  useEffect(() => { dirtyRef.current = dirty; }, [dirty]);

  useEffect(() => {
    const unload = (event) => {
      if (!dirtyRef.current || allowRef.current) return;
      event.preventDefault();
      event.returnValue = "";
    };
    const click = (event) => {
      if (!dirtyRef.current || allowRef.current || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = event.target.closest?.("a[href]");
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.href === window.location.href) return;
      event.preventDefault();
      event.stopPropagation();
      setDestination(url.href);
    };
    window.addEventListener("beforeunload", unload);
    document.addEventListener("click", click, true);
    return () => { window.removeEventListener("beforeunload", unload); document.removeEventListener("click", click, true); };
  }, []);

  useEffect(() => {
    if (!dirty) return;
    window.history.pushState({ profileEditGuard: true }, "", window.location.href);
    const back = () => {
      if (allowRef.current) return;
      backRef.current = true;
      window.history.pushState({ profileEditGuard: true }, "", window.location.href);
      setDestination(window.location.href);
    };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, [dirty]);

  const leave = () => {
    if (!destination) return;
    allowRef.current = true;
    const url = new URL(destination);
    if (backRef.current) { backRef.current = false; window.history.go(-2); }
    else if (url.origin === window.location.origin) router.push(url.pathname + url.search + url.hash);
    else window.location.assign(url.href);
    setDestination(null);
  };
  return { warningOpen: Boolean(destination), stay: () => setDestination(null), leave };
}
