import {
  ArrowRight,
  Fingerprint,
  LockKeyhole,
  Radar,
  ShieldCheck,
} from "lucide-react";

const cards = [
  {
    icon: Fingerprint,
    title: "Identity",
    text: "Use MFA everywhere",
    className: "self-start",
  },
  {
    icon: Radar,
    title: "Awareness",
    text: "Spot threats early",
    className: "self-end",
  },
];

export default function HeroSection() {
  return (
    <section
      id="top"
      className="relative min-h-svh overflow-hidden px-5 pb-20 pt-20 sm:px-8 md:pt-24 lg:flex lg:items-center lg:py-24"
    >
      <div className="pointer-events-none absolute left-[7%] top-24 size-64 rounded-full bg-brand-primary/10 blur-[100px]" />
      <div className="pointer-events-none absolute bottom-20 right-[6%] size-72 rounded-full bg-brand-secondary/10 blur-[110px]" />
      <div className="pointer-events-none absolute inset-0 opacity-65 [background-image:linear-gradient(color-mix(in_srgb,var(--border)_85%,transparent)_1px,transparent_1px),linear-gradient(90deg,color-mix(in_srgb,var(--border)_85%,transparent)_1px,transparent_1px)] [background-size:40px_40px] [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />
      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-10 md:gap-10 lg:grid-cols-[1.05fr_.95fr] lg:gap-10">
        <div className="order-2 flex flex-col items-center text-center lg:order-1 lg:items-start lg:text-left">
          <div className="mb-7 inline-flex items-center gap-3 rounded-full border border-border bg-surface px-3 py-2 pr-4 shadow-sm">
            <span className="grid size-7 place-items-center rounded-full bg-brand-primary text-brand-contrast">
              <ShieldCheck size={15} />
            </span>
            <span className="text-sm font-medium text-foreground">
              Practical security for everyday life
            </span>
          </div>
          <h1 className="max-w-4xl font-display text-[clamp(3.35rem,7vw,6.25rem)] font-semibold leading-[.92] tracking-[-.07em] text-foreground">
            Your strongest firewall{" "}
            <span className="relative inline-block text-brand-primary">
              is you.
              <svg
                aria-hidden="true"
                viewBox="0 0 310 18"
                preserveAspectRatio="none"
                className="absolute -bottom-2 left-0 h-3 w-full overflow-visible text-brand-secondary"
              >
                <path
                  d="M4 13C82 3 220 2 306 10"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>
          <p className="mt-8 max-w-xl text-sm leading-6 text-muted sm:text-base sm:leading-7">
            Learn how to recognize phishing, protect your accounts, and use
            public networks safely through short, practical lessons.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <a
              href="/login"
              className="rounded-full bg-brand-primary px-5 py-3 text-sm font-medium text-brand-contrast shadow-lg shadow-brand-primary/20 transition hover:-translate-y-0.5 hover:bg-brand-primary-hover dark:text-[#f5f5f5]"
            >
              Start training
            </a>
            <a
              href="#phishing"
              className="inline-flex items-center gap-2 rounded-full px-3 py-3 text-sm font-medium text-foreground transition hover:text-brand-primary"
            >
              Explore the lessons <ArrowRight size={15} aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className="order-1 mx-auto w-full max-w-xl lg:order-2 lg:max-w-xl">
          <div className="relative flex min-h-88 flex-col justify-center gap-5 px-2 pt-4 pb-0 sm:min-h-[24rem] sm:px-8 sm:py-5 md:min-h-[23rem] md:py-3 lg:min-h-[32rem] lg:py-10">
            <div className="absolute left-1/2 top-1/2 size-72 -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand-primary/20 bg-brand-primary/5 sm:size-80 lg:size-[22rem]" />
            <div className="absolute left-1/2 top-1/2 grid size-28 -translate-x-1/2 -translate-y-1/2 rotate-6 place-items-center rounded-[1.75rem] bg-brand-primary text-brand-contrast shadow-2xl shadow-brand-primary/25">
              <LockKeyhole size={44} />
            </div>
            {cards.map(({ icon: Icon, title, text, className }, index) => (
              <div
                key={title}
                style={{ "--card-rotation": index === 0 ? "-2deg" : "2deg" }}
                className={`relative z-10 w-[88%] max-w-sm animate-[hero-card-float_6s_ease-in-out_infinite] [animation-fill-mode:both] motion-reduce:animate-none transition-transform duration-300 hover:-translate-y-2 lg:w-[90%] lg:max-w-md ${index === 1 ? "[animation-delay:1.2s]" : ""} ${className}`}
              >
                <div className="rounded-3xl border border-border bg-surface/95 p-5 shadow-[0_20px_60px_rgba(20,20,20,.10)] backdrop-blur-xl transition-shadow duration-300 hover:shadow-[0_26px_70px_rgba(20,20,20,.16)] dark:bg-gray-700 sm:p-6">
                  <div className="flex items-center gap-4">
                    <span className="grid size-11 place-items-center rounded-2xl bg-brand-primary/10 text-brand-primary">
                      <Icon size={22} />
                    </span>
                    <div>
                      <p className="font-display font-semibold text-foreground">
                        {title}
                      </p>
                      <p className="mt-1 text-sm text-muted">{text}</p>
                    </div>
                    <span className="ml-auto size-2.5 animate-pulse rounded-full bg-green-500 motion-reduce:animate-none" />
                  </div>
                </div>
              </div>
            ))}
            <div className="relative z-20 mt-1 self-center rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground shadow-lg transition-transform duration-500 hover:-translate-y-1 dark:bg-gray-700">
              <span className="mr-2 inline-block size-2 animate-pulse rounded-full bg-green-500 motion-reduce:animate-none" />
              Defense status: ready
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
