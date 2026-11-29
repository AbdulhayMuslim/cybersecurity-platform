import { Eye, Link2, MailWarning, TimerReset } from "lucide-react";
import { SectionIntro, shell } from "./shared";

const signals = [
  { icon: Eye, title: "Check the sender", text: "Look closely at the address, not only the display name." },
  { icon: TimerReset, title: "Question urgency", text: "Pressure and fear are common tricks used to stop you thinking." },
  { icon: Link2, title: "Inspect links", text: "Preview the real destination before opening any link." },
];

export default function PhishingSection() {
  return <section id="phishing" className={`${shell} bg-surface/45`}>
    <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[.8fr_1.2fr] lg:gap-20">
      <div className="mx-3 w-auto max-w-sm sm:mx-auto sm:w-full"><div className="relative aspect-[4/5]">
        <div className="absolute inset-0 rotate-3 rounded-[2.25rem] bg-brand-secondary/15" />
        <div className="absolute inset-0 -rotate-3 rounded-[2.25rem] border border-brand-primary/30 bg-brand-primary/10" />
        <div className="absolute inset-3 flex flex-col overflow-hidden rounded-[1.7rem] border border-[var(--showcase-border)] bg-[var(--showcase-bg)] p-5 text-[var(--showcase-text)] shadow-xl dark:bg-gray-800">
          <div className="flex items-center justify-between text-xs text-[var(--showcase-muted)]"><span>INBOX</span><span className="rounded-full bg-red-500/15 px-3 py-1 text-red-500 dark:text-red-300">Suspicious</span></div>
          <div className="mt-7 flex items-center gap-3"><span className="grid size-11 place-items-center rounded-full bg-[var(--showcase-soft)] text-sm font-semibold">IT</span><div><p className="font-semibold">Security Team</p><p className="text-xs text-[var(--showcase-muted)]">support@secure-check.co</p></div></div>
          <h3 className="mt-9 font-display text-2xl font-semibold leading-tight">Your account will be locked today.</h3>
          <p className="mt-4 text-sm leading-6 text-[var(--showcase-muted)]">Confirm your password immediately to keep access.</p>
          <div className="mt-7 rounded-full bg-red-500 py-3 text-center text-sm font-semibold text-white">Verify account</div>
          <div className="mt-auto flex items-center gap-2 rounded-2xl border border-amber-500/25 bg-amber-500/10 p-4 text-xs leading-5 text-amber-700 dark:text-amber-100"><MailWarning size={20} className="shrink-0" />This message uses urgency and an unfamiliar domain.</div>
        </div>
      </div></div>
      <div><SectionIntro eyebrow="Phishing defense" icon={MailWarning} title={<>Pause before you click.</>} description="Phishing succeeds when a message feels more urgent than it feels suspicious. A ten second check can protect your account." responsiveCentered />
        <div className="mt-9 grid gap-3 sm:grid-cols-3">{signals.map(({ icon: Icon, title, text }, index) => <article key={title} className={`group rounded-2xl border p-5 transition duration-300 hover:-translate-y-1 hover:shadow-xl ${index === 1 ? "border-brand-primary bg-brand-primary text-brand-contrast shadow-lg shadow-brand-primary/15" : "border-border bg-background"}`}><span className={`grid size-10 place-items-center rounded-xl ${index === 1 ? "bg-brand-contrast/15" : "bg-brand-primary/10 text-brand-primary"}`}><Icon size={19} /></span><h3 className={`mt-6 font-display text-lg font-semibold ${index === 1 ? "text-brand-contrast" : "text-foreground"}`}>{title}</h3><p className={`mt-2 text-sm leading-6 ${index === 1 ? "text-brand-contrast/80" : "text-muted"}`}>{text}</p></article>)}</div>
      </div>
    </div>
  </section>;
}
