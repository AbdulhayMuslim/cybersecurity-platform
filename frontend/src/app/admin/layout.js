import AdminShell from "@/components/admin/AdminShell";

export const metadata = { title: "Admin dashboard | AM Security", description: "Manage AM Security learning content." };

export default function AdminLayout({ children }) { return <AdminShell>{children}</AdminShell>; }
