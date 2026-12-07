import type { StatusTone } from "@/types/status";
import type { TimeEntryType } from "@/types/timesheet";

export const TIME_ENTRY_TYPES: TimeEntryType[] = ["BILLABLE", "NON_BILLABLE"];

export const TIME_ENTRY_TYPE_LABEL: Record<TimeEntryType, string> = {
  BILLABLE: "Billable",
  NON_BILLABLE: "Non-billable",
};

/** Badge tone of each type of work. */
export const TIME_ENTRY_TYPE_TONE: Record<TimeEntryType, StatusTone> = {
  BILLABLE: "success",
  NON_BILLABLE: "warning",
};
