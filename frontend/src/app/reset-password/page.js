import AuthForm, { AuthSubmitButton } from "@/components/shared/AuthForm";
import Link from "next/link";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import ThemeSwitcher from "@/components/shared/ThemeSwitcher";
import PasswordInput from "@/components/shared/PasswordInput";

export const metadata = { title: "Choose a new password | AM Security" };

export default function ResetPasswordPage() {
  return (
    <main className="relative grid min-h-svh place-items-center overflow-hidden bg-[#eceef2] bg-[url('/assets/images/herobg.png')] bg-cover bg-center p-4 text-foreground before:absolute before:inset-0 before:bg-transparent dark:bg-background dark:before:bg-background/85">
      <section className="relative z-10 w-full max-w-md rounded-[1.75rem] border border-border bg-surface/95 pb-8 pt-3 text-center shadow-[0_26px_80px_rgba(36,32,27,.15)] backdrop-blur-xl dark:shadow-black/40">
        <div className="flex justify-end px-5">
          <ThemeSwitcher />
        </div>
        <div className="px-5 sm:px-6">
          <span className="mx-auto grid size-12 place-items-center rounded-xl border border-brand-primary/50 bg-brand-primary/10 text-brand-primary">
            <LockKeyhole size={22} />
          </span>
          <h1 className="mt-4 font-display text-2xl font-bold">
            Choose a new password
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-muted">
            Use at least 8 characters with uppercase and lowercase letters and
            numbers.
          </p>
          <AuthForm kind="reset" className="mt-6 grid gap-4 text-left">
            <label className="text-xs font-bold" htmlFor="password">
              New password
              <PasswordInput
                id="password"
                name="password"
                minLength="8"
                autoComplete="new-password"
                required
              />
            </label>
            <label className="text-xs font-bold" htmlFor="confirm-password">
              Confirm password
              <PasswordInput
                id="confirm-password"
                name="confirm-password"
                minLength="8"
                autoComplete="new-password"
                required
              />
            </label>
            <AuthSubmitButton busyLabel="Resetting password..."
              className="min-h-11 w-full rounded-xl bg-brand-primary px-4 text-sm font-semibold text-brand-contrast dark:text-[#f5f5f5] hover:-translate-y-0.5 hover:bg-brand-primary-hover"
              type="submit"
            >
              Reset password
            </AuthSubmitButton>
          </AuthForm>
          <Link
            className="mt-5 inline-flex items-center gap-1.5 text-xs text-brand-primary hover:underline"
            href="/login"
          >
            <ArrowLeft size={14} /> Back to sign in
          </Link>
        </div>
      </section>
    </main>
  );
}
