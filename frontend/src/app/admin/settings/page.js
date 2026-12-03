"use client";

import { PasswordSettings } from "@/app/dashboard/settings/page";

export default function AdminSettingsPage() {
  return <PasswordSettings breadcrumbHref="/admin" breadcrumbLabel="Overview" email="admin@amsecurity.com" />;
}
