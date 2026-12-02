import { Award, MoreHorizontal, Plus } from "lucide-react";
import { AdminPageHeader, AdminSearch, AdminTable, AdminToolbar, PrimaryButton, StatusBadge } from "@/components/admin/AdminUI";
import { adminAchievements } from "@/data/adminDashboard";

export default function AchievementsPage() {
  return <div className="space-y-4 lg:space-y-6">
    <AdminPageHeader title="Achievements" />
    <AdminToolbar action={<PrimaryButton icon={Plus}>New achievement</PrimaryButton>}><AdminSearch placeholder="Search achievements" /></AdminToolbar>
    <AdminTable columns={["Achievement", "Unlock requirement", "Unlocked by", "Status", ""]} rows={adminAchievements} renderRow={(item) => <tr key={item.title} className="hover:bg-background/50"><td className="px-5 py-4"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-amber-500/10 text-amber-500"><Award size={19} /></span><span className="font-semibold">{item.title}</span></div></td><td className="px-5 py-4 text-muted">{item.requirement}</td><td className="px-5 py-4">{item.unlocked} students</td><td className="px-5 py-4"><StatusBadge>{item.status}</StatusBadge></td><td className="px-5 py-4"><button type="button" aria-label={`Actions for ${item.title}`} className="grid size-9 place-items-center rounded-lg text-muted hover:bg-background"><MoreHorizontal size={18} /></button></td></tr>} />
  </div>;
}
