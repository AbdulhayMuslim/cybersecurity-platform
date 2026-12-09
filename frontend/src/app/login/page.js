import AuthForm, { AuthSubmitButton } from "@/components/shared/AuthForm";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ThemeSwitcher from "@/components/shared/ThemeSwitcher";
import PasswordInput from "@/components/shared/PasswordInput";

export const metadata = {
  title: "Sign in | AM Security",
  description: "Secure access to your AM Security training dashboard.",
};

export default function LoginPage() {
  return (
    <main className="relative grid min-h-svh place-items-center overflow-hidden bg-[#eceef2] bg-[url('/assets/images/herobg.png')] bg-cover bg-center p-4 text-foreground before:absolute before:inset-0 before:bg-transparent dark:bg-background dark:before:bg-background/85">
      <section className="relative z-10 w-full max-w-md">
        <AuthForm kind="login" className="rounded-[1.75rem] border border-border bg-surface/95 px-5 pb-6 pt-3 text-foreground shadow-[0_26px_80px_rgba(36,32,27,.15)] backdrop-blur-xl dark:shadow-black/40">
          <div className="mb-4 flex items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex gap-1.5 text-xs text-muted hover:text-brand-primary"
            >
              <ArrowLeft size={14} /> Back to website
            </Link>
            <ThemeSwitcher />
          </div>
          <div className="px-0 sm:px-6">
            <div className="mx-auto mb-5 grid size-20 place-items-center rounded-full border border-brand-primary/20 bg-brand-primary/5 dark:border-brand-primary/25 dark:bg-brand-primary/10">
              <Image
                src="/site icon.webp"
                alt="AM Security"
                width={56}
                height={23}
                priority
                className="h-auto w-14 object-contain"
              />
            </div>
            <h1 className="mb-6 text-center font-display text-lg font-bold">
              SIGN IN TO CONTINUE
            </h1>
            <label className="block text-xs font-bold" htmlFor="email">
              Email
              <input
                className="mt-2 block w-full rounded-xl border border-border bg-gray-100 dark:bg-background px-4 py-3 text-sm text-foreground outline-none placeholder:text-muted focus:border-brand-primary font-normal"
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
              />
            </label>
            <label className="mt-4 block text-xs font-bold" htmlFor="password">
              Password
              <PasswordInput
                id="password"
                name="password"
                autoComplete="current-password"
                required
              />
            </label>
            <div className="mt-4 flex items-center justify-between gap-4 text-xs text-muted">
              <label className="flex items-center gap-2">
                <input
                  className="accent-brand-primary"
                  type="checkbox"
                  name="remember"
                />{" "}
                Keep this device trusted
              </label>
              <Link
                href="/forgot-password"
                className="shrink-0 text-brand-primary hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <AuthSubmitButton busyLabel="Signing in..."
              className="mt-4 min-h-11 w-full rounded-xl bg-brand-primary px-4 text-sm font-semibold text-brand-contrast dark:text-[#f5f5f5] hover:-translate-y-0.5 hover:bg-brand-primary-hover"
              type="submit"
            >
              Sign in
            </AuthSubmitButton>
            <p className="mt-4 text-center text-xs">
              <Link
                className="font-semibold text-brand-primary hover:underline"
                href="/signup"
              >
                Create an account
              </Link>
            </p>
          </div>
        </AuthForm>
      </section>
    </main>
  );
}
