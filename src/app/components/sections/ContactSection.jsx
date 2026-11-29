import {
  BookOpen,
  Check,
  Clock3,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { shell } from "./shared";

export default function ContactSection() {
  return (
    <section id="contact" className={`${shell} !pb-4`}>
      <div className="mx-auto mb-10 flex max-w-4xl flex-col items-center text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-brand-primary/10 px-4 py-2 text-sm font-semibold text-brand-primary">
          <ShieldCheck size={16} />
          Ready when you are
        </span>
        <h2 className="mt-5 font-display text-[clamp(2.2rem,5vw,4.75rem)] font-semibold leading-[1.02] tracking-[-.06em] text-foreground sm:text-[clamp(2.8rem,5vw,4.75rem)]">
          Make safer choices online.
        </h2>
      </div>
      <div className="mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] border border-border bg-surface shadow-[0_30px_90px_rgba(15,23,42,.12)]">
        <div className="grid lg:grid-cols-[.9fr_1.1fr]">
          <div className="relative overflow-hidden bg-[var(--showcase-soft)] p-7 text-center text-[var(--showcase-text)] sm:p-10 lg:p-12 lg:text-left">
            <div className="absolute -bottom-28 -left-20 size-72 rounded-full bg-brand-primary/25 blur-[70px]" />
            <div className="relative flex flex-col items-center lg:items-start">
              <span className="rounded-full border border-[var(--showcase-border)] bg-[var(--showcase-bg)]/60 px-3 py-2 text-sm">
                Training is available
              </span>
              <h3 className="mt-8 max-w-md font-display text-3xl font-semibold leading-tight sm:text-4xl">
                Build your security confidence one lesson at a time.
              </h3>
              <p className="mt-5 max-w-md text-sm leading-6 text-[var(--showcase-muted)] sm:text-base sm:leading-7">
                Short lessons, clear examples, and practical habits you can use
                right away.
              </p>
              <div className="mt-10 grid grid-cols-2 gap-3 text-left">
                <div className="rounded-2xl border border-[var(--showcase-border)] bg-[var(--showcase-bg)]/55 p-4">
                  <Clock3 className="text-brand-secondary" />
                  <p className="mt-3 font-semibold">Short lessons</p>
                  <p className="mt-1 text-sm text-[var(--showcase-muted)]">
                    Learn at your own pace
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--showcase-border)] bg-[var(--showcase-bg)]/55 p-4">
                  <MessageCircle className="text-brand-secondary" />
                  <p className="mt-3 font-semibold">Clear guidance</p>
                  <p className="mt-1 text-sm text-[var(--showcase-muted)]">
                    No confusing jargon
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="relative p-7 sm:p-10 lg:p-12">
            <span className="grid size-10 place-items-center rounded-full bg-brand-primary/10 text-brand-primary">
              <Check size={18} />
            </span>
            <h3 className="mt-7 font-display text-3xl font-semibold text-foreground">
              Start your first mission.
            </h3>
            <p className="mt-4 max-w-lg text-sm leading-6 text-muted sm:text-base sm:leading-7">
              Create your account and begin with phishing awareness, the skill
              that protects every other part of your digital life.
            </p>
            <ul className="mt-8 space-y-4">
              {[
                "Interactive awareness lessons",
                "Practical examples from real life",
                "Progress you can build on",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-3 text-foreground"
                >
                  <span className="grid size-6 place-items-center rounded-full bg-brand-primary/10 text-brand-primary">
                    <Check size={14} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <a
              href="/login"
              className="mt-9 inline-flex items-center gap-2 rounded-full bg-brand-primary px-6 py-3.5 text-sm font-medium text-brand-contrast shadow-lg shadow-brand-primary/20 hover:bg-brand-primary-hover"
            >
              <BookOpen size={18} />
              Begin training
            </a>
          </div>
        </div>
      </div>
      <footer className="mx-auto mt-12 flex max-w-7xl flex-col items-center justify-between gap-2 border-t border-border pb-4 pt-3 text-sm text-muted sm:flex-row sm:gap-5 lg:pb-4">
        <span className="text-brand-primary">
          Designed & Developed by Abdulhay Muslim
        </span>
        <span>© 2026 AM Security</span>
      </footer>
    </section>
  );
}
