import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock3,
  Flame,
  LockKeyhole,
  Play,
  ShieldCheck,
  Star,
  Target,
  Trophy,
} from "lucide-react";

const stats = [
  { label: "Lessons complete", value: "12", note: "of 20 lessons", icon: BookOpen, color: "text-brand-primary", bg: "bg-brand-primary/10" },
  { label: "Learning time", value: "6.5h", note: "+45 min this week", icon: Clock3, color: "text-violet-500", bg: "bg-violet-500/10" },
  { label: "Points earned", value: "1,280", note: "220 to next level", icon: Star, color: "text-amber-500", bg: "bg-amber-500/10" },
  { label: "Current streak", value: "5 days", note: "Personal best: 8", icon: Flame, color: "text-orange-500", bg: "bg-orange-500/10" },
];

const courses = [
  { title: "Password Security", detail: "3 of 4 lessons", progress: 75, icon: LockKeyhole, color: "bg-brand-primary" },
  { title: "Spotting Phishing", detail: "2 of 5 lessons", progress: 40, icon: Target, color: "bg-violet-500" },
  { title: "Safe Browsing", detail: "1 of 3 lessons", progress: 33, icon: ShieldCheck, color: "bg-brand-secondary" },
];

const activity = [
  { title: "Passed Password Basics quiz", meta: "Score: 90% · Today", icon: CheckCircle2, color: "text-brand-secondary", bg: "bg-brand-secondary/10" },
  { title: "Completed Strong Passwords", meta: "+100 points · Yesterday", icon: Star, color: "text-amber-500", bg: "bg-amber-500/10" },
  { title: "Unlocked Quick Learner", meta: "Achievement · 3 days ago", icon: Trophy, color: "text-violet-500", bg: "bg-violet-500/10" },
];

export default function DashboardPage() {
  return (
    <div className="space-y-6 lg:space-y-8">
      <section className="overflow-hidden rounded-3xl bg-[linear-gradient(125deg,#008ed8,#006ca8_55%,#18496a)] p-6 text-white shadow-[0_22px_60px_rgb(0_109_168_/.22)] sm:p-8">
        <div className="relative z-10 max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-[.2em] text-white/75">Welcome back, Alex</p>
          <h1 className="mt-3 font-display text-2xl font-bold leading-tight sm:text-3xl lg:text-4xl">
            Every lesson makes you harder to fool.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/80 sm:text-base">
            You are 60% through your learning path. Continue where you left off and keep your streak alive.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Link href="/dashboard/lessons" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-[#006ca8] shadow-lg hover:-translate-y-0.5">
              <Play size={17} fill="currentColor" /> Continue learning
            </Link>
            <span className="text-sm font-semibold text-white/90">12 of 20 lessons complete</span>
          </div>
        </div>
        <div className="pointer-events-none absolute" />
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Learning summary">
        {stats.map(({ label, value, note, icon: Icon, color, bg }) => (
          <article key={label} className="rounded-2xl border border-border bg-surface p-5 shadow-[0_10px_30px_rgb(20_20_20_/.04)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-muted">{label}</p>
                <p className="mt-2 font-display text-2xl font-bold">{value}</p>
                <p className="mt-1 text-xs text-muted">{note}</p>
              </div>
              <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${bg} ${color}`}><Icon size={21} /></span>
            </div>
          </article>
        ))}
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(20rem,.75fr)]">
        <section className="rounded-3xl border border-border bg-surface p-5 shadow-[0_10px_30px_rgb(20_20_20_/.04)] sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[.15em] text-brand-primary">Your learning</p>
              <h2 className="mt-1 font-display text-xl font-bold">Courses in progress</h2>
            </div>
            <Link href="/dashboard/lessons" className="text-sm font-semibold text-brand-primary hover:underline">View all</Link>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {courses.map(({ title, detail, progress, icon: Icon, color }) => (
              <article key={title} className="rounded-2xl border border-border p-4">
                <span className={`grid size-11 place-items-center rounded-xl text-white ${color}`}><Icon size={21} /></span>
                <h3 className="mt-4 font-display text-base font-bold">{title}</h3>
                <p className="mt-1 text-xs text-muted">{detail}</p>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-foreground/10">
                  <div className={`h-full rounded-full ${color}`} style={{ width: `${progress}%` }} />
                </div>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="text-muted">Progress</span><span className="font-semibold">{progress}%</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-border bg-surface p-5 shadow-[0_10px_30px_rgb(20_20_20_/.04)] sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[.15em] text-brand-secondary">Weekly goal</p>
              <h2 className="mt-1 font-display text-xl font-bold">3 of 5 lessons</h2>
            </div>
            <span className="grid size-12 place-items-center rounded-full bg-brand-secondary/10 text-brand-secondary"><Target size={23} /></span>
          </div>
          <div className="mt-6 h-3 overflow-hidden rounded-full bg-foreground/10">
            <div className="h-full w-3/5 rounded-full bg-brand-secondary" />
          </div>
          <p className="mt-3 text-sm leading-6 text-muted">Complete two more lessons before Sunday to reach your weekly goal.</p>
          <div className="mt-5 grid grid-cols-5 gap-2" aria-label="Weekly lesson activity">
            {[true, true, true, false, false].map((complete, index) => (
              <div key={index} className="text-center">
                <span className={`mx-auto grid size-8 place-items-center rounded-full ${complete ? "bg-brand-secondary text-white dark:text-brand-contrast" : "border border-border text-muted"}`}>
                  {complete ? <CheckCircle2 size={16} /> : index + 1}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-border bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">Recent activity</h2>
            <Link href="/dashboard/progress" aria-label="View progress" className="grid size-9 place-items-center rounded-full border border-border text-muted hover:text-brand-primary"><ArrowUpRight size={17} /></Link>
          </div>
          <div className="mt-4 divide-y divide-border">
            {activity.map(({ title, meta, icon: Icon, color, bg }) => (
              <div key={title} className="flex items-center gap-3 py-4">
                <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${bg} ${color}`}><Icon size={19} /></span>
                <div><p className="text-sm font-semibold">{title}</p><p className="mt-1 text-xs text-muted">{meta}</p></div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-border bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div><p className="text-xs font-semibold uppercase tracking-[.15em] text-violet-500">Latest achievement</p><h2 className="mt-1 font-display text-xl font-bold">Quiz Master</h2></div>
            <span className="grid size-14 place-items-center rounded-2xl bg-violet-500/10 text-violet-500"><Award size={28} /></span>
          </div>
          <p className="mt-5 text-sm leading-6 text-muted">You scored 90% or higher on three quizzes. Keep the sharp thinking going.</p>
          <Link href="/dashboard/achievements" className="mt-5 inline-flex min-h-10 items-center rounded-xl border border-border px-4 text-sm font-semibold hover:border-violet-500 hover:text-violet-500">See achievements</Link>
        </section>
      </div>
    </div>
  );
}
