import type { Metadata } from "next";
import { AuthCard } from "@/features/auth/components/auth-card";

export const metadata: Metadata = {
  title: "Accept Invitation",
};

export default function InvitePage() {
  return <AuthCard title="Join TaskFlow" />;
}
