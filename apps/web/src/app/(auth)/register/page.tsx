import type { Metadata } from "next";
import { AuthCard } from "@/features/auth/components/auth-card";

export const metadata: Metadata = {
  title: "Sign Up",
};

export default function RegisterPage() {
  return <AuthCard title="Create an account" />;
}
