import type { Metadata } from "next";
import { Suspense } from "react";
import {
  AcceptInvitationForm,
  AcceptInvitationSkeleton,
} from "@/features/auth/components/accept-invitation-form";

export const metadata: Metadata = {
  title: "Accept Invitation",
};

// The form reads ?token=, which is known only at request time.
export default function InvitePage() {
  return (
    <Suspense fallback={<AcceptInvitationSkeleton />}>
      <AcceptInvitationForm />
    </Suspense>
  );
}
