import { Fingerprint, KeyRound, LockKeyhole, ShieldCheck } from "lucide-react";
import { SectionIntro, shell } from "./shared";

const practices = [
  {
    icon: KeyRound,
    title: "Use a manager",
    text: "Let a password manager create and remember strong passwords for you.",
    tags: ["Encrypted", "Convenient"],
  },
  {
    icon: Fingerprint,
    title: "Turn on MFA",
    text: "Add a second check so a stolen password is not enough to sign in.",
    tags: ["Authenticator", "Passkeys"],
    featured: true,
  },
  {
    icon: LockKeyhole,
    title: "Keep each one unique",
    text: "Never reuse a password across important accounts and services.",
    tags: ["No reuse", "16+ characters"],
  },
];

export default function PasswordSection() {
  return (
    <section id="passwords" className={`${shell} pb-0`}>
      <div className="mx-auto max-w-7xl">
        <SectionIntro
          centered
          eyebrow="Password security"
          icon={LockKeyhole}
          title={<>Three habits. Much stronger accounts.</>}
          description="Good password security should feel simple. Use the right tools once, then let them protect you every day."
        />
        <div className="mx-auto mt-12 grid gap-4 lg:w-[90%] lg:grid-cols-3">
          {practices.map(({ icon: Icon, title, text, tags, featured }) => (
            <article
              key={title}
              className={`relative overflow-hidden rounded-4xl border p-7 shadow-[0_18px_50px_rgba(15,23,42,.06)] transition duration-300 hover:-translate-y-1 ${featured ? "border-brand-primary bg-brand-primary text-brand-contrast" : "border-border bg-surface"}`}
            >
              <div
                className={`grid size-14 place-items-center rounded-2xl ${featured ? "bg-brand-contrast/15" : "bg-brand-primary/10 text-brand-primary"}`}
              >
                <Icon size={25} />
              </div>
              <h3
                className={`mt-4 font-display text-2xl font-semibold ${featured ? "text-brand-contrast" : "text-foreground"}`}
              >
                {title}
              </h3>
              <p
                className={`mt-1 min-h-16 text-sm leading-7 ${featured ? "text-brand-contrast/80" : "text-muted"}`}
              >
                {text}
              </p>
              <div
                className={`mt-3 flex flex-wrap gap-2 border-t pt-3 ${featured ? "border-brand-contrast/20" : "border-border"}`}
              >
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium ${featured ? "bg-brand-contrast/10" : "bg-background text-muted"}`}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
        <div className="mx-auto mt-8 flex items-center justify-center gap-3 rounded-2xl border border-border bg-surface px-5 py-4 text-center text-sm text-muted lg:w-[90%]">
          <ShieldCheck className="size-6 shrink-0 text-brand-primary sm:size-5" />
          <span>
            <strong className="text-foreground">Best first step:</strong> enable
            MFA on your email account today.
          </span>
        </div>
      </div>
    </section>
  );
}
