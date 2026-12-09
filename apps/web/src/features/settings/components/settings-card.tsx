import type { ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface SettingsCardProps {
  title: string;
  description?: string;
  children?: ReactNode;
}

/** The content card of a settings page, e.g. "Profile Information". */
export function SettingsCard({ title, description, children }: SettingsCardProps) {
  return (
    <Card className="gap-6 py-6">
      <CardHeader className="px-5 sm:px-6">
        <CardTitle className="font-semibold">{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      {children && <CardContent className="px-5 sm:px-6">{children}</CardContent>}
    </Card>
  );
}
