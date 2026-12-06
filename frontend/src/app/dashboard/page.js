"use client";

import DashboardOverviewContent from "@/components/student/DashboardOverviewContent";
import { useLearningProgress } from "@/data/learningProgress";
import { useProfileDetails } from "@/data/profileDetails";

export default function DashboardPage() {
  const profile = useProfileDetails();
  const progress = useLearningProgress();
  return <DashboardOverviewContent profile={profile} progress={progress} />;
}
