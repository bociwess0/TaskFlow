import type { Metadata } from "next";
import { ChangePasswordForm } from "@/features/settings/components/change-password-form";

export const metadata: Metadata = {
  title: "Security Settings",
};

export default function SecuritySettingsPage() {
  return <ChangePasswordForm />;
}
