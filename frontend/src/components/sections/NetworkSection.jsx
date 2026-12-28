import { Globe2, Laptop, ShieldCheck, Smartphone, Wifi } from "lucide-react";
import { shell } from "./shared";

const devices = [
  { icon: Laptop, label: "Laptop" },
  { icon: Smartphone, label: "Phone" },
  { icon: Globe2, label: "Browser" },
];

export default function NetworkSection() {
  return (
    <section id="network" className={shell}>
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] border border-[var(--showcase-border)] bg-[var(--showcase-bg)] px-6 py-12 text-[var(--showcase-text)] shadow-[0_30px_90px_rgba(15,23,42,.12)] sm:px-10 lg:px-14 lg:py-12">
        <div className="absolute -left-24 -top-32 size-96 rounded-full bg-brand-primary/25 blur-[110px]" />
        <div className="absolute -bottom-40 -right-32 size-[30rem] rounded-full bg-brand-secondary/20 blur-[130px]" />
        <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(color-mix(in_srgb,var(--showcase-border)_65%,transparent)_1px,transparent_1px),linear-gradient(90deg,color-mix(in_srgb,var(--showcase-border)_65%,transparent)_1px,transparent_1px)] [background-size:32px_32px] [mask-image:linear-gradient(to_bottom,black,transparent_90%)]" />
        <div className="relative grid items-center gap-12 lg:grid-cols-[1fr_1fr]">
          <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-secondary/25 bg-brand-secondary/10 px-4 py-2 text-sm font-semibold text-brand-secondary">
              <Wifi size={16} />
              Network awareness
            </span>
            <h2 className="mt-6 max-w-2xl font-display text-[clamp(2.2rem,5vw,4.75rem)] font-semibold leading-[.98] tracking-[-.06em] sm:text-[clamp(2.8rem,5vw,4.75rem)]">
              Not every network is friendly.
            </h2>
            <p className="mt-5 max-w-xl text-sm leading-6 text-[var(--showcase-muted)] sm:text-base sm:leading-7">
              Public WiFi is convenient, but it should never be trusted with
              sensitive activity. Verify the network, prefer mobile data, and
              avoid important logins.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-2 lg:justify-start">
              {[
                "Verify the network name",
                "Turn off automatic connection",
                "Use HTTPS",
              ].map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-[var(--showcase-border)] bg-[var(--showcase-soft)] px-4 py-2 text-sm text-[var(--showcase-muted)]"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
          <div className="relative mx-auto grid aspect-square w-full max-w-md place-items-center">
            <div className="absolute inset-[6%] rounded-full border border-[var(--showcase-border)]" />
            <div className="absolute inset-[20%] rounded-full border border-dashed border-[var(--showcase-border)]" />
            <div className="relative grid size-28 place-items-center rounded-4xl bg-brand-primary text-brand-contrast shadow-2xl shadow-brand-primary/30">
              <ShieldCheck size={50} />
            </div>
            {devices.map(({ icon: Icon, label }, index) => (
              <div
                key={label}
                className={`absolute flex items-center gap-3 rounded-2xl border border-(--showcase-border) bg-(--showcase-soft) px-4 py-3 backdrop-blur ${index === 0 ? "left-0 top-[18%]" : index === 1 ? "right-0 top-[30%]" : "bottom-[8%] left-[18%]"}`}
              >
                <Icon size={20} className="text-brand-secondary" />
                <span className="text-sm">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
