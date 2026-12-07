import AuthForm from "@/components/shared/AuthForm";
import GoogleSignInButton from "@/components/shared/GoogleSignInButton";
import Link from "next/link";
import { ArrowLeft, UserPlus } from "lucide-react";
import PasswordInput from "@/components/shared/PasswordInput";
import ThemeSwitcher from "@/components/shared/ThemeSwitcher";

export const metadata = {
  title: "Create an account | AM Security",
  description: "Create your AM Security training account.",
};

export default function SignupPage() {
  return (
    <main className="relative grid min-h-svh place-items-center overflow-hidden bg-[#eceef2] bg-[url('/assets/images/herobg.png')] bg-cover bg-center p-4 text-foreground before:absolute before:inset-0 before:bg-transparent dark:bg-background dark:before:bg-background/85">
      <section className="relative z-10 w-full max-w-2xl rounded-[1.75rem] border border-border bg-surface/95 pb-8 pt-3 text-center shadow-[0_26px_80px_rgba(36,32,27,.15)] backdrop-blur-xl dark:shadow-black/40">
        <div className="flex justify-end px-5">
          <ThemeSwitcher />
        </div>
        <div className="px-5 sm:px-8">
          <span className="mx-auto grid size-12 place-items-center rounded-xl border border-brand-primary/50 bg-brand-primary/10 text-brand-primary">
            <UserPlus size={22} />
          </span>
          <h1 className="mt-4 font-display text-2xl font-bold">
            Create your account
          </h1>
          <AuthForm kind="signup" className="mt-6 grid gap-4 text-left md:grid-cols-2">
            <div className="md:col-span-2">
              <GoogleSignInButton className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-gray-100 px-4 text-sm font-semibold hover:-translate-y-0.5 hover:bg-brand-primary/10 dark:bg-background">
                Continue with Google
              </GoogleSignInButton>
            </div>
            <label className="text-xs font-bold" htmlFor="name">
              Full name
              <input
                className="mt-2 block w-full rounded-xl border border-border bg-gray-100 px-4 py-3 text-sm font-normal text-foreground outline-none placeholder:text-muted focus:border-brand-primary dark:bg-background"
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
              />
            </label>
            <label className="text-xs font-bold" htmlFor="email">
              Email
              <input
                className="mt-2 block w-full rounded-xl border border-border bg-gray-100 px-4 py-3 text-sm font-normal text-foreground outline-none placeholder:text-muted focus:border-brand-primary dark:bg-background"
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
              />
            </label>
            <label className="text-xs font-bold" htmlFor="password">
              Password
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
            <button
              className="min-h-11 w-full rounded-xl bg-brand-primary px-4 text-sm font-semibold text-brand-contrast dark:text-[#f5f5f5] hover:-translate-y-0.5 hover:bg-brand-primary-hover md:col-span-2"
              type="submit"
            >
              Create account
            </button>
          </AuthForm>
          <p className="mt-5 text-xs text-muted">
            Already have an account?{" "}
            <Link
              className="font-semibold text-brand-primary hover:underline"
              href="/login"
            >
              Sign in
            </Link>
          </p>
          <Link
            className="mt-4 inline-flex items-center gap-1.5 text-xs text-brand-primary hover:underline"
            href="/"
          >
            <ArrowLeft size={14} /> Back to website
          </Link>
        </div>
      </section>
    </main>
  );
}
