import { Breadcrumbs } from "@/components/student/LearningUI";

export default function SettingsPage() {
  return <div className="space-y-7"><Breadcrumbs items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Settings" }]} /><section className="rounded-3xl border border-border bg-surface p-6"><h1 className="font-display text-2xl font-bold">Settings</h1></section></div>;
}
