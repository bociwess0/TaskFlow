import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandProps {
  /** "sidebar" on the dark sidebar, "default" on light pages (e.g. sign-in). */
  variant?: "sidebar" | "default";
  href?: string;
}

export function Brand({ variant = "sidebar", href = "/dashboard" }: BrandProps) {
  const onSidebar = variant === "sidebar";

  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-3",
        onSidebar ? "focus-visible:ring-sidebar-ring/50" : "focus-visible:ring-ring/50",
      )}
    >
      <span
        className={cn(
          "flex size-8 items-center justify-center rounded-lg",
          onSidebar
            ? "bg-sidebar-primary text-sidebar-primary-foreground"
            : "bg-primary text-primary-foreground",
        )}
      >
        <svg viewBox="0 0 32 32" className="size-5" aria-hidden>
          <path d="M9 10h14v3h-5.5v12h-3V13H9z" fill="currentColor" />
        </svg>
      </span>
      <span
        className={cn(
          "text-lg font-bold tracking-tight",
          onSidebar ? "text-sidebar-accent-foreground" : "text-foreground",
        )}
      >
        TaskFlow
      </span>
    </Link>
  );
}
