import type { UtilizationThresholds } from "@/types/resource";

/*
 * Organization settings rules as pure functions; the form, the mock service and the API check
 * the same ones. Each check returns an error message, or null when the rule is met.
 */

export const AVAILABLE_THRESHOLD_MIN = 1;
export const AVAILABLE_THRESHOLD_MAX = 99;
export const OVERALLOCATED_THRESHOLD_MIN = 50;
export const OVERALLOCATED_THRESHOLD_MAX = 200;

function isWholeNumberBetween(value: number, min: number, max: number): boolean {
  return Number.isInteger(value) && value >= min && value <= max;
}

/** Below this percent a member is Available: a whole number from 1 to 99. */
export function checkAvailableThreshold(value: number) {
  return isWholeNumberBetween(value, AVAILABLE_THRESHOLD_MIN, AVAILABLE_THRESHOLD_MAX)
    ? null
    : `Must be a whole number from ${AVAILABLE_THRESHOLD_MIN} to ${AVAILABLE_THRESHOLD_MAX}.`;
}

/** Above this percent a member is Overallocated: a whole number from 50 to 200. */
export function checkOverallocatedThreshold(value: number) {
  return isWholeNumberBetween(value, OVERALLOCATED_THRESHOLD_MIN, OVERALLOCATED_THRESHOLD_MAX)
    ? null
    : `Must be a whole number from ${OVERALLOCATED_THRESHOLD_MIN} to ${OVERALLOCATED_THRESHOLD_MAX}.`;
}

/** Available must start below Overallocated, so Active is never empty. */
export function checkThresholdOrder({ available, overallocated }: UtilizationThresholds) {
  return available < overallocated
    ? null
    : "The Available threshold must be lower than the Overallocated threshold.";
}

/** All threshold rules in order; the first broken rule's message, or null. */
export function checkUtilizationThresholds(thresholds: UtilizationThresholds) {
  return (
    checkAvailableThreshold(thresholds.available) ??
    checkOverallocatedThreshold(thresholds.overallocated) ??
    checkThresholdOrder(thresholds)
  );
}
