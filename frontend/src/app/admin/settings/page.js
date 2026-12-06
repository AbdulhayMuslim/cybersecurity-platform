"use client";

import { PasswordSettings } from "@/app/dashboard/settings/page";
import { useProfileDetails } from "@/data/profileDetails";

export default function AdminSettingsPage() {
  const profile = useProfileDetails(true);
  return <PasswordSettings breadcrumbHref="/admin" breadcrumbLabel="Overview" email={profile.email} previewOnly />;
}
