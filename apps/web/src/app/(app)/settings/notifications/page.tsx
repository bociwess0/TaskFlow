import type { Metadata } from "next";
import { SettingsCard } from "@/features/settings/components/settings-card";

export const metadata: Metadata = {
  title: "Notification Settings",
};

export default function NotificationsSettingsPage() {
  return <SettingsCard title="Notifications" />;
}
