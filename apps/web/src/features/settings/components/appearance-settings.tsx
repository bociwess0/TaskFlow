import { Monitor, Moon, Sun, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { SettingsCard } from "@/features/settings/components/settings-card";
import { cn } from "@/lib/utils";

interface ThemeOption {
  value: "light" | "dark" | "system";
  label: string;
  icon: LucideIcon;
  /** Only the light theme exists in v1 (spec); the others come later. */
  available: boolean;
}

const THEME_OPTIONS: ThemeOption[] = [
  { value: "light", label: "Light", icon: Sun, available: true },
  { value: "dark", label: "Dark", icon: Moon, available: false },
  { value: "system", label: "System", icon: Monitor, available: false },
];

/** Appearance settings: the theme. Version 1 has only the light theme. */
export function AppearanceSettings() {
  return (
    <SettingsCard title="Appearance" description="Choose how TaskFlow looks to you.">
      <fieldset>
        <legend className="mb-3 text-sm font-medium">Theme</legend>
        <RadioGroup defaultValue="light" className="grid gap-3 sm:grid-cols-3">
          {THEME_OPTIONS.map(({ value, label, icon: Icon, available }) => (
            <Label
              key={value}
              htmlFor={`theme-${value}`}
              className={cn(
                "flex items-center gap-3 rounded-lg border p-4 font-normal has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5",
                !available && "cursor-not-allowed opacity-60",
              )}
            >
              <RadioGroupItem id={`theme-${value}`} value={value} disabled={!available} />
              <Icon className="size-4 text-muted-foreground" aria-hidden />
              <span className="flex-1 font-medium">{label}</span>
              {!available && <Badge variant="neutral">Coming later</Badge>}
            </Label>
          ))}
        </RadioGroup>
      </fieldset>
    </SettingsCard>
  );
}
