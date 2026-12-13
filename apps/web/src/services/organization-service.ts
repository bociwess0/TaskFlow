import { checkUtilizationThresholds } from "@/lib/organization-rules";
import { canManageOrganization } from "@/lib/user-role";
import { ApiError } from "@/services/api-error";
import { getMockCurrentUser } from "@/services/auth-service";
import {
  readOrganizationSettings,
  writeOrganizationSettings,
} from "@/services/mock/organization-store";
import { mockError, mockResponse } from "@/services/mock-response";
import type { UtilizationThresholds } from "@/types/resource";
import type { OrganizationSettings } from "@/types/settings";

const FORBIDDEN_MESSAGE = "Only admins can manage organization settings.";

/** For other mock services that calculate utilization statuses (resources). */
export function getMockUtilizationThresholds(): UtilizationThresholds {
  return readOrganizationSettings().thresholds;
}

/** Organization settings (GET /settings/organization). Like the API: 403 for non-admins. */
export function getOrganizationSettings(): Promise<OrganizationSettings> {
  if (!canManageOrganization(getMockCurrentUser())) {
    return mockError(new ApiError(403, FORBIDDEN_MESSAGE));
  }
  return mockResponse(readOrganizationSettings());
}

/**
 * Saves organization settings (PUT /settings/organization). Like the API: 403 for non-admins,
 * 400 for thresholds that break a rule from lib/organization-rules.ts. New thresholds change
 * the utilization statuses on Resources right away.
 */
export function updateOrganizationSettings(
  settings: OrganizationSettings,
): Promise<OrganizationSettings> {
  if (!canManageOrganization(getMockCurrentUser())) {
    return mockError(new ApiError(403, FORBIDDEN_MESSAGE));
  }
  const error = checkUtilizationThresholds(settings.thresholds);
  if (error) {
    return mockError(new ApiError(400, error));
  }

  const saved: OrganizationSettings = {
    thresholds: { ...settings.thresholds },
    allowRegistration: settings.allowRegistration,
  };
  writeOrganizationSettings(saved);
  return mockResponse(saved);
}
