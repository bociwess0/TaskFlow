import type { Metadata } from "next";
import { IntegrationsSettings } from "@/features/settings/components/integrations-settings";

export const metadata: Metadata = {
  title: "Integrations",
};

export default function IntegrationsSettingsPage() {
  return <IntegrationsSettings />;
}
