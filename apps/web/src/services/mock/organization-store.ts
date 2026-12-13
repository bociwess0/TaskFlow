import { DEFAULT_UTILIZATION_THRESHOLDS } from "@/lib/utilization";
import type { OrganizationSettings } from "@/types/settings";

/** Organization settings of the mock backend (one organization). */
let organizationSettings: OrganizationSettings = {
  thresholds: DEFAULT_UTILIZATION_THRESHOLDS,
  allowRegistration: false,
};

export function readOrganizationSettings(): OrganizationSettings {
  return organizationSettings;
}

export function writeOrganizationSettings(settings: OrganizationSettings): void {
  organizationSettings = settings;
}
