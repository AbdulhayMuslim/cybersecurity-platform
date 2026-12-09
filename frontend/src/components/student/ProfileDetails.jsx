"use client";

import AppButton from "@/components/shared/AppButton";

import Image from "next/image";
import { toast } from "sonner";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import useUnsavedChanges from "@/hooks/useUnsavedChanges";
import { EmailVerificationPrompt, EmailVerificationStatus } from "@/components/shared/ProfileDialogs";
import UnsavedChangesDialog from "@/components/shared/UnsavedChangesDialog";
import { BookOpen, LockKeyhole, Save, ShieldCheck, Star, Trash2, UserRound, Zap } from "lucide-react";
import ProfilePhotoAction from "@/components/shared/ProfilePhotoAction";
import { PageHeading, ProgressBar } from "./LearningUI";
import { courses } from "@/data/studentLearning";
import { learningSummary, useLearningProgress } from "@/data/learningProgress";
import { applyProfileAvatar, useProfileAvatar } from "@/data/profileAvatar";
import { accountRoleLabel, saveProfileDetails, useProfileDetails } from "@/data/profileDetails";
import { profileApi } from "@/services/api";
import DeleteDialog from "@/components/shared/DeleteDialog";

export default function ProfileDetails({ admin = false }) {
  const router = useRouter();
  const learningProgress = useLearningProgress();
  const { completedLessons, overall: overallProgress, startedCourses, completedCourses, quiz: { average: quizAverage } } = learningSummary(learningProgress);
  const savedProfile = useProfileDetails(admin);
  const [draft, setDraft] = useState(null);
  const profile = draft ?? savedProfile;
  const [saving, setSaving] = useState(false);
  const [avatarDraft, setAvatarDraft] = useState(undefined);
  const savedAvatar = useProfileAvatar();
  const avatar = avatarDraft === undefined ? savedAvatar : avatarDraft;
  const dirty = Boolean(savedProfile.id) && (profile.name !== savedProfile.name || profile.email !== savedProfile.email || avatar !== savedAvatar);
  const navigation = useUnsavedChanges(dirty);
  const [avatarError, setAvatarError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const avatarInput = useRef(null);
  const update = (field, value) => { setDraft((current) => ({ ...(current ?? savedProfile), [field]: value })); };

  const deleteAccount = async (password) => {
    if (deleting || !savedProfile.id) return;
    setDeleting(true);
    try {
      await profileApi.remove(savedProfile.id, password);
      setDraft(null);
      setAvatarDraft(undefined);
      router.replace("/login");
    } catch (error) {
      setDeleting(false);
      throw error;
    }
  };

  const saveProfile = async (event) => {
    event?.preventDefault();
    try { setSaving(true); const updated = await saveProfileDetails(admin, profile, avatarDraft); if (avatarDraft !== undefined) applyProfileAvatar(updated.avatarUrl); setAvatarDraft(undefined); setDraft(null); toast.success("Profile changes saved."); return true; }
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

  return <><div className={admin ? "space-y-2 lg:space-y-7" : "space-y-4 lg:space-y-6"}><PageHeading eyebrow="Account" title={admin ? "Administrator profile" : "Your profile"} action={<span className="inline-flex items-center gap-2 text-sm font-semibold text-brand-secondary"><ShieldCheck size={18} /> Account protected</span>} /><div className="grid gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(20rem,.85fr)]"><form onSubmit={saveProfile} className="overflow-visible rounded-2xl border border-border bg-surface shadow-[0_10px_30px_rgb(20_20px_/.04)]">
    <div className="px-4 py-5 sm:px-7"><div className="flex min-w-0 flex-col items-center gap-3 text-center sm:flex-row sm:text-left"><div className="relative shrink-0"><Image src={avatar || "/assets/images/avatar.png"} alt="" width={72} height={72} unoptimized={Boolean(avatar)} className="size-32 rounded-full object-cover sm:size-[72px]" /><input ref={avatarInput} type="file" accept="image/*" onChange={chooseAvatar} className="sr-only" /><ProfilePhotoAction action="edit" onClick={() => avatarInput.current?.click()} />{avatar && <ProfilePhotoAction action="delete" onClick={() => { setAvatarDraft(null); setAvatarError(""); }} />}</div><div className="min-w-0"><h2 className="truncate font-display text-lg font-bold sm:text-xl">{profile.name}</h2><p className="mt-1 truncate text-sm text-muted">{profile.email}</p></div>{!admin && <AppButton type="button" onClick={() => setConfirmDelete(true)} disabled={!savedProfile.id || deleting} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-red-500/30 px-3 text-sm font-semibold text-red-600 transition-colors duration-300 hover:border-red-500 hover:bg-red-500/10 focus-visible:border-red-500 disabled:cursor-not-allowed disabled:opacity-50 sm:ml-auto dark:text-red-400"><Trash2 size={16} />Delete account</AppButton>}</div>{avatarError && <p role="alert" className="mt-3 text-center text-xs text-red-600 dark:text-red-400 sm:text-left">{avatarError}</p>}<div className="mt-5 grid grid-cols-1 gap-4 border-y border-border py-4 min-[430px]:grid-cols-3"><Stat className="bg-brand-primary/10" icon={<BookOpen className="size-9 sm:size-10" />} value={String(completedLessons)} label="Lessons" /><Stat className="bg-brand-secondary/10" icon={<Star className="size-9 sm:size-10" />} value={String(startedCourses)} label="Courses started" /><Stat className="bg-violet-500/10" icon={<ShieldCheck className="size-9 sm:size-10" />} value={String(completedCourses)} label="Courses complete" /></div></div>
    <div className="px-4 pb-4 pt-1 sm:px-7 sm:pb-7 sm:pt-1"><div className="flex items-center gap-3"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-primary/10 text-brand-primary"><UserRound size={21} /></span><h2 className="font-display text-xl font-bold">Profile details</h2></div><div className="mt-6 grid gap-4 sm:grid-cols-2"><div><label className="block text-sm font-semibold">Full name<input value={profile.name} onChange={(event) => update("name", event.target.value)} className="mt-2 block min-h-11 w-full rounded-xl border border-border bg-gray-100 px-4 font-normal outline-none focus:border-brand-primary dark:bg-background" /></label></div><div><label className="block text-sm font-semibold">Email address<input type="email" value={profile.email} onChange={(event) => update("email", event.target.value)} className="mt-2 block min-h-11 w-full rounded-xl border border-border bg-gray-100 px-4 font-normal outline-none focus:border-brand-primary dark:bg-background" /></label><EmailVerificationPrompt profile={savedProfile} dirty={dirty} /></div></div><div className="mt-6 flex flex-col items-stretch gap-3 min-[400px]:flex-row min-[400px]:items-center"><AppButton type="submit" disabled={!dirty || saving} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-primary px-5 text-sm font-bold text-white hover:bg-brand-primary-hover disabled:cursor-not-allowed disabled:opacity-50"><Save size={17} /> {saving ? "Saving..." : "Save changes"}</AppButton></div></div>
  </form><div className="space-y-4"><section className="rounded-2xl border border-border bg-surface p-5 shadow-[0_10px_30px_rgb(20_20_20_/.04)] sm:p-6"><div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-brand-secondary/10 text-brand-secondary"><Zap size={21} /></span><h2 className="font-display text-xl font-bold">Your learning snapshot</h2></div><div className="mt-6 space-y-5"><ProgressBar value={overallProgress} label="Overall path" color="bg-brand-primary" /><ProgressBar value={Math.round(completedCourses / courses.length * 100)} label="Courses complete" color="bg-brand-secondary" /><div className="flex items-center gap-3 rounded-xl bg-brand-secondary/10 p-4 text-sm"><ShieldCheck className="shrink-0 text-brand-secondary" size={20} /><span>{quizAverage === null ? "Complete a quiz to see your average score." : `Your average quiz score is ${quizAverage}%.`}</span></div></div></section><section className="rounded-2xl border border-border bg-surface p-5 shadow-[0_10px_30px_rgb(20_20_20_/.04)] sm:p-6"><div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-amber-500/10 text-amber-500"><LockKeyhole size={21} /></span><h2 className="font-display text-xl font-bold">Account security</h2></div><div className="mt-5 divide-y divide-border"><EmailVerificationStatus profile={savedProfile} /><div className="flex items-center justify-between py-3 text-sm"><span className="flex items-center gap-2 text-muted"><ShieldCheck size={17} /> Account role</span><span className="font-bold text-brand-secondary">{accountRoleLabel(savedProfile.role)}</span></div></div></section></div></div></div><UnsavedChangesDialog {...navigation} open={navigation.warningOpen} save={saveProfile} saving={saving} />{confirmDelete && <DeleteDialog title="Delete your account?" description="This permanently deletes your account and all your learning history. This action cannot be undone." requirePassword onClose={() => setConfirmDelete(false)} onConfirm={deleteAccount} />}</>;
}

function Stat({ className, icon, value, label }) { return <div className={`flex min-w-0 items-center justify-center gap-2 rounded-2xl px-2 py-3 text-brand-primary ${className}`}><span className="shrink-0">{icon}</span><div className="min-w-0 text-foreground"><p className="truncate font-display text-base font-bold sm:text-lg">{value}</p><p className="truncate text-xs text-muted">{label}</p></div></div>; }
