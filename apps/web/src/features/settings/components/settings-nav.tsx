"use client";

import {
  Bell,
  Blocks,
  Building2,
  Globe,
  type LucideIcon,
  Palette,
  Shield,
  User,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser } from "@/hooks/use-current-user";
import { canManageOrganization } from "@/lib/user-role";
import { cn } from "@/lib/utils";

interface SettingsNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  adminOnly?: boolean;
}

const SETTINGS_NAV_ITEMS: SettingsNavItem[] = [
  { label: "Profile", href: "/settings/profile", icon: User },
  { label: "Account", href: "/settings/account", icon: Globe },
  { label: "Notifications", href: "/settings/notifications", icon: Bell },
  { label: "Appearance", href: "/settings/appearance", icon: Palette },
  { label: "Security", href: "/settings/security", icon: Shield },
  { label: "Integrations", href: "/settings/integrations", icon: Blocks },
  { label: "Organization", href: "/settings/organization", icon: Building2, adminOnly: true },
];

/**
 * Settings sections: a vertical menu on desktop, a horizontal scrolling bar on mobile.
 * Organization is only listed for admins (the page itself also checks).
 */
export function SettingsNav() {
  const pathname = usePathname();
  const { data: currentUser } = useCurrentUser();
  const isAdmin = currentUser ? canManageOrganization(currentUser) : false;
  const items = SETTINGS_NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);

  return (
    <nav aria-label="Settings" className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
      <ul className="flex gap-1 md:flex-col">
        {items.map((item) => (
          <li key={item.href} className="shrink-0">
            <SettingsNavLink item={item} isActive={pathname === item.href} />
          </li>
        ))}
      </ul>
    </nav>
  );
}

function SettingsNavLink({ item, isActive }: { item: SettingsNavItem; isActive: boolean }) {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        isActive
          ? "bg-primary/10 text-primary"
          : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
      )}
    >
      <Icon className="size-4 shrink-0" aria-hidden />
      {item.label}
    </Link>
  );
}

/** Placeholder while the pathname (request data) is not known yet. */
export function SettingsNavSkeleton() {
  return (
    <div className="flex gap-1 overflow-hidden md:flex-col" aria-hidden>
      {SETTINGS_NAV_ITEMS.filter((item) => !item.adminOnly).map((item) => (
        <Skeleton key={item.href} className="h-10 w-28 shrink-0 rounded-lg md:w-full" />
      ))}
    </div>
  );
}
