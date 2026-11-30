import DashboardShell from "@/components/student/DashboardShell";

export const metadata = {
  title: "Student dashboard | AM Security",
  description: "Track your cybersecurity training progress.",
};

export default function DashboardLayout({ children }) {
  return <DashboardShell>{children}</DashboardShell>;
}
