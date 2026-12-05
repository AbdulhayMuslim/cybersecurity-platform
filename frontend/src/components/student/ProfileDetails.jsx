"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { BookOpen, Camera, CheckCircle2, Flame, LockKeyhole, Mail, Save, ShieldCheck, Star, Trash2, UserRound, Zap } from "lucide-react";
import { PageHeading, ProgressBar } from "./LearningUI";
import { courses } from "@/data/studentLearning";
import { lessonComplete, useLearningProgress } from "@/data/learningProgress";
import { setProfileAvatar, useProfileAvatar } from "@/data/profileAvatar";

const initialProfile = { name: "Alex Student", email: "alex@example.com" };

export default function ProfileDetails({ admin = false }) {
  const learningProgress = useLearningProgress();
  const completedLessons = courses.reduce((total, course) => total + course.lessons.filter((lesson) => lessonComplete(course.id, lesson, learningProgress)).length, 0);
  const totalLessons = courses.reduce((total, course) => total + course.lessons.length, 0);
  const overallProgress = totalLessons ? Math.round(completedLessons / totalLessons * 100) : 0;
  const startingProfile = admin ? { name: "AM Security Admin", email: "admin@amsecurity.com" } : initialProfile;
  const [profile, setProfile] = useState(startingProfile);
  const stats = admin ? [{ icon: <BookOpen size={28} />, value: "24", label: "Courses" }, { icon: <UserRound size={28} />, value: "128", label: "Students" }, { icon: <ShieldCheck size={28} />, value: "12", label: "Quizzes" }] : [{ icon: <Star size={28} />, value: "1,280", label: "Points" }, { icon: <Flame size={28} />, value: "5 days", label: "Streak" }, { icon: <BookOpen size={28} />, value: "7", label: "Lessons" }];
  const [saved, setSaved] = useState(false);
  const avatar = useProfileAvatar();
  const [avatarError, setAvatarError] = useState("");
  const avatarInput = useRef(null);
  const update = (field, value) => { setSaved(false); setProfile((current) => ({ ...current, [field]: value })); };

  const saveProfile = (event) => {
    event.preventDefault();
    window.localStorage.setItem("am-security-profile", JSON.stringify(profile));
    setSaved(true);
  };

  const chooseAvatar = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.value = "";
    try {
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 320;
      const context = canvas.getContext("2d");
      const side = Math.min(bitmap.width, bitmap.height);
      context.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 320, 320);
      bitmap.close();
      if (!setProfileAvatar(canvas.toDataURL("image/jpeg", 0.85))) throw new Error("Storage unavailable");
      setAvatarError("");
    } catch { setAvatarError("This photo could not be saved. Try a different image."); }
  };

  return <div className={admin ? "space-y-2 lg:space-y-7" : "space-y-4 lg:space-y-6"}><PageHeading eyebrow="Account" title={admin ? "Administrator profile" : "Your profile"} action={<span className="inline-flex items-center gap-2 text-sm font-semibold text-brand-secondary"><ShieldCheck size={18} /> Account protected</span>} /><div className="grid gap-4 lg:gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(20rem,.85fr)]"><form onSubmit={saveProfile} className="overflow-visible rounded-2xl border border-border bg-surface shadow-[0_10px_30px_rgb(20_20px_/.04)]">
    <div className="px-4 py-5 sm:px-7"><div className="flex min-w-0 flex-col items-center gap-3 text-center sm:flex-row sm:text-left"><div className="relative shrink-0"><Image src={avatar || "/assets/images/avatar.png"} alt="" width={72} height={72} unoptimized={Boolean(avatar)} className="size-14 rounded-full object-cover sm:size-[72px]" /><input ref={avatarInput} type="file" accept="image/*" onChange={chooseAvatar} className="sr-only" /><button type="button" onClick={() => avatarInput.current?.click()} aria-label="Edit profile photo" title="Edit profile photo" className="absolute -bottom-0.5 -right-0.5 grid size-7 place-items-center rounded-md border-2 border-surface bg-brand-primary text-white shadow-md transition hover:bg-brand-primary-hover"><Camera size={13} /></button>{avatar && <button type="button" onClick={() => { setProfileAvatar(null); setAvatarError(""); }} aria-label="Delete profile photo" title="Delete profile photo" className="absolute -bottom-0.5 -left-0.5 grid size-7 place-items-center rounded-md border-2 border-surface bg-red-500 text-white shadow-md transition hover:bg-red-600"><Trash2 size={12} /></button>}</div><div className="min-w-0"><h2 className="truncate font-display text-lg font-bold sm:text-xl">{profile.name}</h2><p className="mt-1 truncate text-sm text-muted">{profile.email}</p></div></div>{avatarError && <p role="alert" className="mt-3 text-center text-xs text-red-600 dark:text-red-400 sm:text-left">{avatarError}</p>}<div className="mt-5 grid grid-cols-1 gap-2 border-y border-border py-4 min-[430px]:grid-cols-3 sm:gap-3"><Stat className="bg-brand-primary/10" icon={<Star size={28} />} value="1,280" label="Points" /><Stat className="bg-brand-secondary/10" icon={<Flame size={28} />} value="5 days" label="Streak" /><Stat className="bg-violet-500/10" icon={<BookOpen size={28} />} value={String(completedLessons)} label="Lessons" /></div></div>
    <div className="px-4 pb-4 pt-1 sm:px-7 sm:pb-7 sm:pt-1"><div className="flex items-center gap-3"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-primary/10 text-brand-primary"><UserRound size={21} /></span><h2 className="font-display text-xl font-bold">Profile details</h2></div><div className="mt-6 grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold">Full name<input value={profile.name} onChange={(event) => update("name", event.target.value)} className="mt-2 min-h-11 w-full rounded-xl border border-border bg-gray-100 px-4 font-normal outline-none focus:border-brand-primary dark:bg-background" /></label><label className="text-sm font-semibold">Email address<input type="email" value={profile.email} onChange={(event) => update("email", event.target.value)} className="mt-2 min-h-11 w-full rounded-xl border border-border bg-gray-100 px-4 font-normal outline-none focus:border-brand-primary dark:bg-background" /></label></div><div className="mt-6 flex flex-col items-stretch gap-3 min-[400px]:flex-row min-[400px]:items-center"><button type="submit" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-primary px-5 text-sm font-bold text-white hover:bg-brand-primary-hover"><Save size={17} /> Save changes</button>{saved && <span className="flex items-center justify-center gap-2 text-sm font-semibold text-brand-secondary"><CheckCircle2 size={17} /> Saved</span>}</div></div>
  </form><div className="space-y-4 lg:space-y-6"><section className="rounded-2xl border border-border bg-surface p-5 shadow-[0_10px_30px_rgb(20_20_20_/.04)] sm:p-6"><div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-brand-secondary/10 text-brand-secondary"><Zap size={21} /></span><h2 className="font-display text-xl font-bold">Your learning snapshot</h2></div><div className="mt-6 space-y-5"><ProgressBar value={overallProgress} label="Overall path" color="bg-brand-primary" /><ProgressBar value={60} label="Weekly goal · 3 of 5 lessons" color="bg-brand-secondary" /><div className="flex items-center gap-3 rounded-2xl bg-brand-secondary/10 p-4 text-sm"><Flame className="shrink-0 text-brand-secondary" size={20} /><span><strong>5 day streak.</strong> Keep going to beat your personal best of 8 days.</span></div></div></section><section className="rounded-2xl border border-border bg-surface p-5 shadow-[0_10px_30px_rgb(20_20_20_/.04)] sm:p-6"><div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-amber-500/10 text-amber-500"><LockKeyhole size={21} /></span><h2 className="font-display text-xl font-bold">Account security</h2></div><div className="mt-5 divide-y divide-border"><div className="flex items-center justify-between py-3 text-sm"><span className="flex items-center gap-2 text-muted"><Mail size={17} /> Email verification</span><span className="font-bold text-brand-secondary">Verified</span></div><div className="flex items-center justify-between py-3 text-sm"><span className="flex items-center gap-2 text-muted"><ShieldCheck size={17} /> Account role</span><span className="font-bold text-brand-secondary">Student</span></div></div></section></div></div></div>;
}

function Stat({ className, icon, value, label }) { return <div className={`flex min-w-0 items-center justify-center gap-2 rounded-2xl px-2 py-3 text-brand-primary ${className}`}><span className="shrink-0">{icon}</span><div className="min-w-0 text-foreground"><p className="truncate font-display text-base font-bold sm:text-lg">{value}</p><p className="truncate text-xs text-muted">{label}</p></div></div>; }
