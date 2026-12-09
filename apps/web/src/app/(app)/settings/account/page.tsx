import type { Metadata } from "next";
import { AccountForm } from "@/features/settings/components/account-form";

export const metadata: Metadata = {
  title: "Account Settings",
};

export default function AccountSettingsPage() {
  return <AccountForm />;
}
