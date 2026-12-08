import { CalendarDays, GitBranch, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SettingsCard } from "@/features/settings/components/settings-card";

interface Integration {
  name: string;
  description: string;
  /** Lucide has no brand icons, so the icons are neutral (as for project links). */
  icon: LucideIcon;
}

/** Planned extensions from the spec; nothing is connected yet. */
const INTEGRATIONS: Integration[] = [
  {
    name: "GitHub",
    description: "Link commits and pull requests to tasks.",
    icon: GitBranch,
  },
  {
    name: "Google Calendar",
    description: "Sync task deadlines and milestones with your calendar.",
    icon: CalendarDays,
  },
];

/** Integrations settings: planned integrations, not available yet. */
export function IntegrationsSettings() {
  return (
    <SettingsCard title="Integrations" description="Connect TaskFlow with the tools you use.">
      <ul className="grid gap-4 lg:grid-cols-2">
        {INTEGRATIONS.map(({ name, description, icon: Icon }) => (
          <li key={name} className="flex flex-col gap-4 rounded-lg border p-4">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-highlight/10 text-highlight">
                <Icon className="size-5" aria-hidden />
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="font-medium">{name}</h3>
                <p className="text-sm text-muted-foreground">{description}</p>
              </div>
            </div>
            <Button variant="outline" size="lg" className="h-10 self-start px-4" disabled>
              Coming soon
            </Button>
          </li>
        ))}
      </ul>
    </SettingsCard>
  );
}
