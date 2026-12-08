import type { Metadata } from "next";
import { SettingsCard } from "@/features/settings/components/settings-card";

export const metadata: Metadata = {
  title: "Organization Settings",
};

export default function OrganizationSettingsPage() {
  return <SettingsCard title="Organization" />;
}
