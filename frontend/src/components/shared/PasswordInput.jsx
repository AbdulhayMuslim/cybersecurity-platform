"use client";

import AppButton from "@/components/shared/AppButton";

import { useRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function PasswordInput({ className = "", ...props }) {
  const [isVisible, setIsVisible] = useState(false);
  const inputRef = useRef(null);

  function toggleVisibility() {
    setIsVisible((visible) => !visible);
    inputRef.current?.focus();
  }

  return (
    <span className="relative mt-2 block">
      <input
        {...props}
        ref={inputRef}
        className={`block w-full rounded-xl border border-border bg-gray-100 px-4 py-3 pr-12 text-sm font-normal text-foreground outline-none placeholder:text-muted focus:border-brand-primary dark:bg-background ${className}`}
        type={isVisible ? "text" : "password"}
      />
      <AppButton
        type="button"
        className="absolute inset-y-0 right-0 grid w-12 place-items-center text-muted hover:text-foreground"
        onMouseDown={(event) => event.preventDefault()}
        onClick={toggleVisibility}
        aria-label={isVisible ? "Hide password" : "Show password"}
        aria-pressed={isVisible}
      >
        {isVisible ? <EyeOff size={18} /> : <Eye size={18} />}
      </AppButton>
    </span>
  );
}
