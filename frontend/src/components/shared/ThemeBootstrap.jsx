"use client";

import { useServerInsertedHTML } from "next/navigation";

const themeInit = `(function(){try{var saved=localStorage.getItem("theme-bootstrap-mode")||localStorage.getItem("theme");var theme=saved==="light"||saved==="dark"?saved:(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");var root=document.documentElement;root.classList.add(theme);root.dataset.theme=theme;root.style.colorScheme=theme;}catch(error){}})();`;

export default function ThemeBootstrap() {
  useServerInsertedHTML(() => (
    <script dangerouslySetInnerHTML={{ __html: themeInit }} />
  ));

  return null;
}
