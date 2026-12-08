import type { Metadata } from "next";
import { SettingsCard } from "@/features/settings/components/settings-card";

export const metadata: Metadata = {
  title: "Profile Settings",
};

export default function ProfileSettingsPage() {
  return <SettingsCard title="Profile Information" />;
}
