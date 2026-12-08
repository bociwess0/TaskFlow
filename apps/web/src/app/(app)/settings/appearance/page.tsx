import type { Metadata } from "next";
import { SettingsCard } from "@/features/settings/components/settings-card";

export const metadata: Metadata = {
  title: "Appearance Settings",
};

export default function AppearanceSettingsPage() {
  return <SettingsCard title="Appearance" />;
}
