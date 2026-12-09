import type { Metadata } from "next";
import { OrganizationSettingsForm } from "@/features/settings/components/organization-settings-form";

export const metadata: Metadata = {
  title: "Organization Settings",
};

export default function OrganizationSettingsPage() {
  return <OrganizationSettingsForm />;
}
