"use client";

import Image from "next/image";
import { toast } from "sonner";
import { useRef, useState } from "react";
import useUnsavedChanges from "@/hooks/useUnsavedChanges";
import { EmailVerificationPrompt, EmailVerificationStatus, UnsavedChangesDialog } from "@/components/shared/ProfileDialogs";
import { BookOpen, Camera, ClipboardCheck, FileText, Save, ShieldCheck, Trash2, UserRound, Users } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminUI";
import { useAdminRecords } from "@/components/admin/records/useAdminRecords";
import { accountRoleLabel, saveProfileDetails, useProfileDetails } from "@/data/profileDetails";
import { applyAdminProfileAvatar, useAdminProfileAvatar } from "@/data/adminProfileAvatar";
import { useAdminStats } from "@/hooks/useAdminStats";

export default function AdminProfileDetails() {
  const adminStats = useAdminStats();
  const courseRecords = useAdminRecords("courses", []);
  const lessonRecords = useAdminRecords("content", []);
  const studentRecords = useAdminRecords("students", []);
  const courses = courseRecords.records;
  const lessons = lessonRecords.records;
  const students = studentRecords.records;
  const savedProfile = useProfileDetails(true);
  const [draft, setDraft] = useState(null);
  const profile = draft ?? savedProfile;
  const [saving, setSaving] = useState(false);
  const [avatarDraft, setAvatarDraft] = useState(undefined);
  const savedAvatar = useAdminProfileAvatar();
  const avatar = avatarDraft === undefined ? savedAvatar : avatarDraft;
  const dirty = Boolean(savedProfile.id) && (profile.name !== savedProfile.name || profile.email !== savedProfile.email || avatar !== savedAvatar);
  const navigation = useUnsavedChanges(dirty);
  const [avatarError, setAvatarError] = useState("");
  const avatarInput = useRef(null);

  const update = (field, value) => {
    setDraft((current) => ({ ...(current ?? savedProfile), [field]: value }));
  };
  const saveProfile = async (event) => {
    event?.preventDefault();
    try { setSaving(true); const updated = await saveProfileDetails(true, profile, avatarDraft); if (avatarDraft !== undefined) applyAdminProfileAvatar(updated.avatarUrl); setAvatarDraft(undefined); setDraft(null); toast.success("Profile changes saved."); return true; }
    catch (error) { if (event) toast.error(error.message); return error.message; }
    finally { setSaving(false); }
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
      setAvatarDraft(canvas.toDataURL("image/jpeg", 0.85));
      setAvatarError("");
    } catch { setAvatarError("This photo could not be saved. Try a different image."); }
  };

  if (!courseRecords.loaded || !lessonRecords.loaded || !studentRecords.loaded) return null;
  return <><div className="space-y-4">
    <AdminPageHeader title="Profile" />
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(20rem,.85fr)]">
      <form onSubmit={saveProfile} className="overflow-visible rounded-2xl border border-border bg-surface shadow-[0_10px_30px_rgb(20_20_20_/.04)]">
        <div className="px-4 py-5 sm:px-7">
          <div className="flex min-w-0 flex-col items-center gap-3 text-center sm:flex-row sm:text-left">
            <div className="relative shrink-0">
              <Image src={avatar || "/assets/images/avatar.png"} alt="" width={72} height={72} unoptimized={Boolean(avatar)} className="size-32 rounded-full object-cover sm:size-[72px]" />
              <input ref={avatarInput} type="file" accept="image/*" onChange={chooseAvatar} className="sr-only" />
              <button type="button" onClick={() => avatarInput.current?.click()} aria-label="Edit profile photo" title="Edit profile photo" className="absolute -bottom-3 -right-3 grid size-11 place-items-center rounded-full border-2 border-surface bg-brand-primary text-white shadow-md transition hover:bg-brand-primary-hover sm:size-7"><Camera className="size-5 sm:size-[13px]" /></button>
              {avatar && <button type="button" onClick={() => { setAvatarDraft(null); setAvatarError(""); }} aria-label="Delete profile photo" title="Delete profile photo" className="absolute -bottom-3 -left-3 grid size-11 place-items-center rounded-full border-2 border-surface bg-red-500 text-white shadow-md transition hover:bg-red-600 sm:size-7"><Trash2 className="size-5 sm:size-3" /></button>}
            </div>
            <div className="min-w-0"><h2 className="truncate font-display text-lg font-bold sm:text-xl">{profile.name}</h2><p className="mt-1 truncate text-sm text-muted">{profile.email}</p></div>
          </div>
          {avatarError && <p role="alert" className="mt-3 text-center text-xs text-red-600 dark:text-red-400 sm:text-left">{avatarError}</p>}
          <div className="mt-5 grid grid-cols-1 gap-4 border-y border-border py-4 min-[430px]:grid-cols-3">
            <Stat className="bg-brand-primary/10" icon={<BookOpen className="size-9 sm:size-10" />} value={courses.length} label="Courses" />
            <Stat className="bg-brand-secondary/10" icon={<FileText className="size-9 sm:size-10" />} value={lessons.length} label="Lessons" />
            <Stat className="bg-violet-500/10" icon={<Users className="size-9 sm:size-10" />} value={students.length} label="Students" />
          </div>
        </div>
        <div className="px-4 pb-4 pt-1 sm:px-7 sm:pb-7">
          <div className="flex items-center gap-3"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-primary/10 text-brand-primary"><UserRound size={21} /></span><h2 className="font-display text-xl font-bold">Profile details</h2></div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div><label className="block text-sm font-semibold">Full name<input value={profile.name} onChange={(event) => update("name", event.target.value)} required className="mt-2 block min-h-11 w-full rounded-xl border border-border bg-gray-100 px-4 font-normal outline-none transition-colors focus:border-brand-primary/70 focus:shadow-[0_0_0_1px_rgb(243_128_34_/.12)] dark:bg-background" /></label></div>
            <div><label className="block text-sm font-semibold">Email address<input type="email" value={profile.email} onChange={(event) => update("email", event.target.value)} required className="mt-2 block min-h-11 w-full rounded-xl border border-border bg-gray-100 px-4 font-normal outline-none transition-colors focus:border-brand-primary/70 focus:shadow-[0_0_0_1px_rgb(243_128_34_/.12)] dark:bg-background" /></label><EmailVerificationPrompt profile={savedProfile} dirty={dirty} /></div>
          </div>
          <div className="mt-6 flex flex-col items-stretch gap-3 min-[400px]:flex-row min-[400px]:items-center"><button type="submit" disabled={!dirty || saving} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-primary px-5 text-sm font-bold text-white hover:bg-brand-primary-hover disabled:cursor-not-allowed disabled:opacity-50"><Save size={17} /> Save changes</button></div>
        </div>
      </form>
      <div className="space-y-4">
        <section className="rounded-2xl border border-border bg-surface p-5 shadow-[0_10px_30px_rgb(20_20_20_/.04)] sm:p-6">
          <div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-brand-secondary/10 text-brand-secondary"><ClipboardCheck size={21} /></span><h2 className="font-display text-xl font-bold">Catalog snapshot</h2></div>
          <div className="mt-6 space-y-5"><Progress label="Average daily active students" display={`${adminStats.dailyActive} / ${adminStats.students}`} value={adminStats.students ? adminStats.dailyActive / adminStats.students * 100 : 0} /><Progress label="Average quiz score" display={adminStats.averageQuizScore == null ? "—%" : `${adminStats.averageQuizScore}%`} value={adminStats.averageQuizScore ?? 0} /><div className="flex items-center gap-3 rounded-2xl bg-brand-secondary/10 p-4 text-sm"><ShieldCheck className="shrink-0 text-brand-secondary" size={20} /><span>Student activity and quiz scores reflect saved learning records.</span></div></div>
        </section>
        <section className="rounded-2xl border border-border bg-surface p-5 shadow-[0_10px_30px_rgb(20_20_20_/.04)] sm:p-6">
          <div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-amber-500/10 text-amber-500"><ShieldCheck size={21} /></span><h2 className="font-display text-xl font-bold">Account information</h2></div>
          <div className="mt-5 divide-y divide-border"><EmailVerificationStatus profile={savedProfile} /><Row icon={ShieldCheck} label="Account role" value={accountRoleLabel(savedProfile.role)} /></div>
        </section>
      </div>
    </div>
  </div><UnsavedChangesDialog {...navigation} open={navigation.warningOpen} save={saveProfile} saving={saving} /></>;
}

function Stat({ className, icon, value, label }) {
  return <div className={`flex min-w-0 items-center justify-center gap-2 rounded-2xl px-2 py-3 text-brand-primary ${className}`}><span className="shrink-0">{icon}</span><div className="min-w-0 text-foreground"><p className="truncate font-display text-base font-bold sm:text-lg">{value}</p><p className="truncate text-xs text-muted">{label}</p></div></div>;
}
function Progress({ label, display, value = 0 }) {
  return <div><div className="flex justify-between gap-3 text-sm"><span className="text-muted">{label}</span><strong>{display}</strong></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-foreground/10" role="img" aria-label={`${label}: ${display}`}><div className="h-full rounded-full bg-brand-primary" style={{ width: `${value}%` }} /></div></div>;
}
function Row({ icon: Icon, label, value }) {
  return <div className="flex items-center justify-between gap-3 py-3 text-sm"><span className="flex shrink-0 items-center gap-2 text-muted"><Icon size={17} /> {label}</span><span className="min-w-0 truncate font-bold text-brand-secondary">{value}</span></div>;
}
