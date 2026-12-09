"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/services/api";
import AppButton from "@/components/shared/AppButton";

const AuthBusyContext = createContext(false);

export function AuthSubmitButton({ busyLabel, children, ...props }) {
  const busy = useContext(AuthBusyContext);
  return (
    <AppButton {...props} type="submit" disabled={busy || props.disabled}>
      {busy ? busyLabel : children}
    </AppButton>
  );
}

export default function AuthForm({ kind, className, children }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const reason = new URLSearchParams(window.location.search).get("error");
    if (reason && kind === "login") queueMicrotask(() => setError(reason));
  }, [kind]);
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    if (
      (kind === "signup" || kind === "reset") &&
      fields.password !== fields["confirm-password"]
    ) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (kind === "login") {
        const { user } = await authApi.login({
          email: fields.email,
          password: fields.password,
        });
        router.push(
          user.role === "ADMIN" || user.role === "SUPER_ADMIN"
            ? "/admin"
            : "/dashboard",
        );
      } else if (kind === "signup") {
        await authApi.signup({
          name: fields.name,
          email: fields.email,
          password: fields.password,
        });
        router.push("/dashboard");
      } else if (kind === "forgot") {
        await authApi.requestReset({ email: fields.email });
        setMessage("If that account exists, a reset link has been requested.");
      } else if (kind === "reset") {
        const token = new URLSearchParams(window.location.search).get("token");
        if (!token) throw new Error("Open a valid password reset link first.");
        await authApi.reset({ token, password: fields.password });
        router.push("/login");
      }
    } catch (caught) {
      setError(caught.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className={className} aria-busy={busy}>
      <AuthBusyContext.Provider value={busy}>
        {children}
      </AuthBusyContext.Provider>
      {error && (
        <p
          role="alert"
          className="col-span-full mx-5 mt-3 text-center text-sm font-medium text-red-600 dark:text-red-400"
        >
          {error}
        </p>
      )}
      {message && (
        <p
          role="status"
          className="col-span-full mx-5 mt-3 text-center text-sm font-medium text-brand-secondary"
        >
          {message}
        </p>
      )}
    </form>
  );
}
