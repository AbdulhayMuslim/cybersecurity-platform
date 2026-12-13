export const shell =
  "relative isolate overflow-hidden px-5 py-16 sm:px-8 lg:py-20";
export const split =
  "relative z-10 mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-2 lg:gap-20";
export const heading =
  "font-display text-[clamp(2.2rem,5vw,4.75rem)] font-semibold leading-[.98] tracking-[-.065em] text-foreground sm:text-[clamp(2.6rem,5vw,4.75rem)]";
export const eyebrow =
  "inline-flex items-center gap-2 rounded-full bg-brand-primary/10 px-4 py-2 text-sm font-semibold text-brand-primary";
export const index = "sr-only";

export function Atmosphere({ diagonal = false }) {
  return diagonal ? (
    <div
      className="pointer-events-none absolute inset-0 -z-10 opacity-25 bg-[repeating-linear-gradient(135deg,transparent_0,transparent_96px,rgba(5,64,54,.35)_97px,rgba(5,64,54,.35)_99px)]"
      aria-hidden="true"
    />
  ) : null;
}

export function SectionIntro({
  eyebrow: label,
  icon: Icon,
  title,
  description,
  centered = false,
  responsiveCentered = false,
}) {
  const alignment = centered
    ? "mx-auto flex max-w-3xl flex-col items-center text-center"
    : responsiveCentered
      ? "flex flex-col items-center text-center lg:items-start lg:text-left"
      : "flex flex-col items-start";
  return (
    <div className={alignment}>
      <span className={eyebrow}>
        {Icon ? <Icon size={16} /> : null}
        {label}
      </span>
      <h2 className={`${heading} mt-5`}>{title}</h2>
      {description ? (
        <p className="mt-5 max-w-2xl text-sm leading-6 text-muted sm:text-base sm:leading-7">
          {description}
        </p>
      ) : null}
    </div>
  );
}
