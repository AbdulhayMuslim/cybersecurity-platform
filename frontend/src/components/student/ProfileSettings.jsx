"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { BookOpen, CheckCircle2, ChevronRight, Flame, LockKeyhole, Mail, Save, ShieldCheck, Star, UserRound, Zap } from "lucide-react";
import { PageHeading, ProgressBar } from "./LearningUI";
import CustomSelect from "@/components/shared/CustomSelect";
import { courses } from "@/data/studentLearning";
import { lessonComplete, useLearningProgress } from "@/data/learningProgress";

const STORAGE_KEY = "am-security-profile";
const initialProfile = { name: "Alex Student", email: "alex@example.com", goal: "5", reminders: true, activityVisible: true, emailUpdates: false };

export default function ProfileSettings() {
  const learningProgress = useLearningProgress();
  const completedLessons = courses.reduce((total, course) => total + course.lessons.filter((lesson) => lessonComplete(course.id, lesson, learningProgress)).length, 0);
  const totalLessons = courses.reduce((total, course) => total + course.lessons.length, 0);
  const overallProgress = totalLessons ? Math.round(completedLessons / totalLessons * 100) : 0;
  const [profile, setProfile] = useState(() => {
    if (typeof window === "undefined") return initialProfile;
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      return stored ? { ...initialProfile, ...JSON.parse(stored) } : initialProfile;
    } catch { return initialProfile; }
  });
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const update = (field, value) => { setSaved(false); setProfile((current) => ({ ...current, [field]: value })); };
  const saveProfile = (event) => {
    event.preventDefault();
    const name = profile.name.trim();
    const email = profile.email.trim();
    if (!name || !/^\S+@\S+\.\S+$/.test(email)) { setError("Enter your name and a valid email address before saving."); return; }
    const nextProfile = { ...profile, name, email };
    setProfile(nextProfile);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextProfile));
    window.dispatchEvent(new CustomEvent("am-profile-updated", { detail: nextProfile }));
    setError(""); setSaved(true);
  };

  return (
    <div className="space-y-4 lg:space-y-6">
      <PageHeading eyebrow="Account" title="Your profile" description="Manage how your learning space looks, works, and keeps you on track." action={<span className="inline-flex items-center gap-2 text-sm font-semibold text-brand-secondary"><ShieldCheck size={18} /> Account protected</span>} />
      <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_10px_30px_rgb(20_20_20_/.04)]">
        <div className="h-16 bg-brand-primary" />
        <div className="flex flex-col gap-5 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7"><div className="flex items-center gap-4"><Image src="/assets/images/avatar.png" alt="" width={64} height={64} className="size-16 shrink-0 rounded-full object-cover" /><div><h2 className="font-display text-xl font-bold">{profile.name || "Your profile"}</h2><p className="mt-1 text-sm text-muted">{profile.email}</p></div></div><div className="flex items-center gap-5 sm:gap-7"><div className="flex items-center gap-2"><Star size={40} className="text-brand-primary" /><div><p className="font-display text-lg font-bold">1,280</p><p className="text-xs text-muted">Points</p></div></div><div className="flex items-center gap-2"><Flame size={40} className="text-brand-primary" /><div><p className="font-display text-lg font-bold">5 days</p><p className="text-xs text-muted">Streak</p></div></div><div className="flex items-center gap-2"><BookOpen size={40} className="text-brand-primary" /><div><p className="font-display text-lg font-bold">7</p><p className="text-xs text-muted">Lessons</p></div></div></div></div>
      </section>
      {saved ? <div role="status" className="flex items-center gap-3 rounded-2xl border border-brand-secondary/25 bg-brand-secondary/10 p-4 text-sm font-bold text-brand-secondary"><CheckCircle2 size={20} /> Profile preferences saved in this browser.</div> : null}
      {error ? <p role="alert" className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm font-semibold text-red-600 dark:text-red-400">{error}</p> : null}
      <div className="grid gap-4 lg:gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(20rem,.85fr)]">
        <form onSubmit={saveProfile} className="rounded-2xl border border-border bg-surface p-5 shadow-[0_10px_30px_rgb(20_20_20_/.04)] sm:p-7"><div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-brand-primary/10 text-brand-primary"><UserRound size={21} /></span><div><h2 className="font-display text-xl font-bold">Profile details</h2><p className="text-sm text-muted">Keep your account information up to date.</p></div></div><div className="mt-6 grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold" htmlFor="profile-name">Full name<input id="profile-name" value={profile.name} onChange={(event) => update("name", event.target.value)} className="mt-2 min-h-11 w-full rounded-xl border border-border bg-gray-100 px-4 font-normal outline-none focus:border-brand-primary dark:bg-background" autoComplete="name" /></label><label className="text-sm font-semibold" htmlFor="profile-email">Email address<input id="profile-email" type="email" value={profile.email} onChange={(event) => update("email", event.target.value)} className="mt-2 min-h-11 w-full rounded-xl border border-border bg-gray-100 px-4 font-normal outline-none focus:border-brand-primary dark:bg-background" autoComplete="email" /></label><label className="text-sm font-semibold sm:col-span-2" htmlFor="learning-goal">Weekly learning goal<CustomSelect ariaLabel="Weekly learning goal" value={profile.goal} onChange={(nextValue) => update("goal", nextValue)} options={[{ value: "3", label: "3 lessons per week · Steady" }, { value: "5", label: "5 lessons per week · Recommended" }, { value: "7", label: "7 lessons per week · Intensive" }]} className="mt-2 w-full font-normal" /></label></div><div className="mt-6 flex flex-wrap items-center gap-4"><button type="submit" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-primary px-5 text-sm font-bold text-white transition-colors hover:bg-brand-primary-hover dark:text-[#f5f5f5]"><Save size={17} /> Save changes</button><span className="text-xs text-muted">Saved only on this device for now.</span></div></form>
      <div className="space-y-4 lg:space-y-6"><section className="rounded-2xl border border-border bg-surface p-5 shadow-[0_10px_30px_rgb(20_20_20_/.04)] sm:p-6"><div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-brand-secondary/10 text-brand-secondary"><Zap size={21} /></span><div><h2 className="font-display text-xl font-bold">Your learning snapshot</h2><p className="text-sm text-muted">A quick look at your momentum.</p></div></div><div className="mt-6 space-y-5"><ProgressBar value={overallProgress} label="Overall path" color="bg-brand-primary" /><ProgressBar value={60} label="Weekly goal · 3 of 5 lessons" color="bg-brand-secondary" /><div className="flex items-center gap-3 rounded-2xl bg-brand-secondary/10 p-4 text-sm"><Flame className="shrink-0 text-brand-secondary" size={20} /><span><strong>5 day streak.</strong> Keep going to beat your personal best of 8 days.</span></div></div></section><section className="rounded-2xl border border-border bg-surface p-5 shadow-[0_10px_30px_rgb(20_20_20_/.04)] sm:p-6"><div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-amber-500/10 text-amber-500"><LockKeyhole size={21} /></span><div><h2 className="font-display text-xl font-bold">Account security</h2><p className="text-sm text-muted">Your account basics are in good shape.</p></div></div><div className="mt-5 divide-y divide-border"><div className="flex items-center justify-between py-3 text-sm"><span className="flex items-center gap-2 text-muted"><Mail size={17} /> Email verification</span><span className="flex items-center gap-1.5 font-bold text-brand-secondary"><CheckCircle2 size={16} /> Verified</span></div><div className="flex items-center justify-between py-3 text-sm"><span className="flex items-center gap-2 text-muted"><ShieldCheck size={17} /> Password strength</span><span className="font-bold text-brand-secondary">Strong</span></div></div><button type="button" onClick={() => window.alert("Password changes will be connected when authentication is added.")} className="mt-4 inline-flex min-h-10 items-center gap-1 rounded-xl border border-border px-4 text-sm font-bold transition-colors hover:border-brand-primary hover:text-brand-primary">Change password <ChevronRight size={16} /></button></section></div></div>
    </div>
  );
}
