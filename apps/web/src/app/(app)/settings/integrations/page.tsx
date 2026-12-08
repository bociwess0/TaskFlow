import type { Metadata } from "next";
import { SettingsCard } from "@/features/settings/components/settings-card";

export const metadata: Metadata = {
  title: "Integrations",
};

export default function IntegrationsSettingsPage() {
  return <SettingsCard title="Integrations" />;
}
