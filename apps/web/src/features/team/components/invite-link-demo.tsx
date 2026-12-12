"use client";

import { Copy } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { MockTabNote } from "@/components/shared/mock-tab-note";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

/**
 * Demo only, until e-mail exists (phase 2): the invitation link to copy or open. Mock data lives
 * in this tab's memory, so a pasted link (a full page load) no longer knows a new invitation;
 * "Open" keeps it by navigating inside the app.
 */
export function InviteLinkDemo({ token }: { token: string }) {
  const path = `/invite?token=${encodeURIComponent(token)}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${path}`);
      toast.success("Invite link copied");
    } catch {
      toast.error("Could not copy the link.");
    }
  };

  return (
    <Alert className="border-dashed px-3 py-2.5">
      <AlertTitle>Demo only: e-mail isn&apos;t set up yet</AlertTitle>
      <AlertDescription className="flex flex-col gap-3">
        <span>Share this link with the new member to let them join.</span>
        <span className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={copyLink}>
            <Copy data-icon="inline-start" />
            Copy invite link
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <Link href={path}>Open invite link</Link>
          </Button>
        </span>
        <MockTabNote />
      </AlertDescription>
    </Alert>
  );
}
