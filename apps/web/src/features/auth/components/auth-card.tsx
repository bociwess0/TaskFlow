import type { ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface AuthCardProps {
  title: string;
  description?: string;
  children?: ReactNode;
}

/** The card of a public auth page, e.g. "Welcome back" / "Sign in to your account". */
export function AuthCard({ title, description, children }: AuthCardProps) {
  return (
    <Card className="gap-6 py-8 shadow-sm">
      <CardHeader className="px-6 sm:px-8">
        <CardTitle className="text-2xl font-bold tracking-tight">
          <h2>{title}</h2>
        </CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      {children && <CardContent className="px-6 sm:px-8">{children}</CardContent>}
    </Card>
  );
}
