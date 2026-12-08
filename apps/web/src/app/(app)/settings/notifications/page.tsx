import type { Metadata } from "next";
import { NotificationSettingsForm } from "@/features/settings/components/notification-settings-form";

export const metadata: Metadata = {
  title: "Notification Settings",
};

export default function NotificationsSettingsPage() {
  return <NotificationSettingsForm />;
}
