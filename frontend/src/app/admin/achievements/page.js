"use client";

import { useState } from "react";
import { Award, Plus } from "lucide-react";
import { AdminPageHeader, AdminSearch, AdminTable, AdminToolbar, PrimaryButton } from "@/components/admin/AdminUI";
import { adminAchievements } from "@/data/adminDashboard";
import RecordActions from "@/components/admin/records/RecordActions";
import { useAdminRecords } from "@/components/admin/records/useAdminRecords";

export default function AchievementsPage() {
  const manager = useAdminRecords("achievements", adminAchievements, [{ name: "title", label: "Achievement title" }, { name: "requirement", label: "Unlock requirement" }]);
  const [query, setQuery] = useState("");
  const visibleAchievements = manager.records.filter((item) =>
    `${item.title} ${item.requirement}`.toLowerCase().includes(query.trim().toLowerCase())
  );
  return <div className="space-y-4 lg:space-y-6">
    <AdminPageHeader title="Achievements" />
    <AdminToolbar action={<PrimaryButton icon={Plus} onClick={manager.create}>New achievement</PrimaryButton>}><AdminSearch placeholder="Search achievements" value={query} onChange={setQuery} /></AdminToolbar>
    <AdminTable columns={["Achievement", "Unlock requirement", "Unlocked by", "Actions"]} rows={visibleAchievements} renderRow={(item) => <tr key={item._recordId} className="hover:bg-foreground/[.06] dark:hover:bg-background/50"><td className="px-5 py-4"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-amber-500/10 text-amber-500"><Award size={19} /></span><span className="font-semibold">{item.title}</span></div></td><td className="px-5 py-4 text-muted">{item.requirement}</td><td className="px-5 py-4">{item.unlocked} students</td><td className="px-5 py-4"><RecordActions record={item} label={item.title} onEdit={manager.edit} onDelete={manager.remove} /></td></tr>} />
    {manager.dialogs}
  </div>;
}
