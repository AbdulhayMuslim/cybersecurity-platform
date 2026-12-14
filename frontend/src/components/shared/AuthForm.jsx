"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/services/api";
import AppButton from "@/components/shared/AppButton";
import EmailVerificationDialog from "@/components/shared/EmailVerificationDialog";
import { useSignupCredentials } from "@/components/shared/SignupCredentials";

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
  const [verificationEmail, setVerificationEmail] = useState("");
  const [resending, setResending] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);
  const [dialogMessage, setDialogMessage] = useState("");
  const [dialogError, setDialogError] = useState("");
  const formRef = useRef(null);
  const signupCredentials = useSignupCredentials();
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const reason = params.get("error");
    if (reason && kind === "login") queueMicrotask(() => setError(reason));
    if (kind === "login" && params.get("verification") === "verified")
      queueMicrotask(() => setMessage("Email verified. You can now sign in."));
  }, [kind]);
  useEffect(() => {
    if (kind !== "login" || !formRef.current) return;
    if (new URLSearchParams(window.location.search).has("verification")) {
      formRef.current.elements.email.value = "";
      formRef.current.elements.password.value = "";
      if (signupCredentials?.credentials)
        signupCredentials.setCredentials(null);
      return;
    }
    if (!signupCredentials?.credentials) return;
    formRef.current.elements.email.value = signupCredentials.credentials.email;
    formRef.current.elements.password.value =
      signupCredentials.credentials.password;
    signupCredentials.setCredentials(null);
  }, [kind, signupCredentials]);
  function closeDialog() {
    setVerificationEmail("");
    setDialogError("");
    if (kind === "signup") {
      const fields = formRef.current?.elements;
      if (fields)
        signupCredentials?.setCredentials({
          email: fields.email.value,
          password: fields.password.value,
        });
      router.push("/login");
    }
  }
  async function resend() {
    setResending(true);
    setDialogMessage("");
    setDialogError("");
    try {
      setDialogMessage(
        (await authApi.resendVerification({ email: verificationEmail }))
          .message,
      );
    } catch (caught) {
      setDialogError(caught.message);
    } finally {
      setResending(false);
    }
  }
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
    if (kind === "login") setVerificationEmail("");
    try {
      if (kind === "login") {
        const { user } = await authApi.login({
          email: fields.email,
          password: fields.password,
        });
        signupCredentials?.setCredentials(null);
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
        setVerificationEmail(fields.email);
        setVerificationSent(true);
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
      if (kind === "login" && caught.code === "EMAIL_UNVERIFIED") {
        setVerificationEmail(fields.email);
        setVerificationSent(Boolean(caught.verificationSent));
        setDialogMessage("");
        setDialogError("");
      } else setError(caught.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <form
        ref={formRef}
        onSubmit={submit}
        className={className}
        aria-busy={busy}
      >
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
      {verificationEmail && (
        <EmailVerificationDialog
          mode={kind}
          email={verificationEmail}
          sent={verificationSent}
          resending={resending}
          error={dialogError}
          message={dialogMessage}
          onDone={closeDialog}
          onResend={resend}
        />
      )}
    </>
  );
}
