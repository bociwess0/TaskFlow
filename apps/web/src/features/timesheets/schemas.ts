import { z } from "zod";
import {
  checkEntryDate,
  checkEntryMinutes,
  DESCRIPTION_MAX_LENGTH,
  MAX_MINUTES_PER_DAY,
  type TimeEntryRuleProject,
} from "@/lib/time-entry-rules";
import { TIME_ENTRY_TYPES } from "@/lib/time-entry-type";
import type { TimeEntry, TimeEntryInput } from "@/types/timesheet";

export const ENTRY_HOURS_MAX = 24;
export const ENTRY_MINUTE_OPTIONS = ["00", "15", "30", "45"] as const;

interface TimeEntrySchemaContext {
  /** Today, YYYY-MM-DD. */
  today: string;
  /** Project the user can log time on, or undefined. */
  findProject: (projectId: string) => TimeEntryRuleProject | undefined;
}

/**
 * Validation for the time entry form. Values are kept as the inputs give them (hours is a
 * string, no task is ""); toTimeEntryInput turns them into the API shape. The date uses the same
 * rule as the service (lib/time-entry-rules.ts); the daily 24 h limit needs the other entries of
 * the day, so the service checks it and the dialog shows its error.
 */
export function getTimeEntrySchema({ today, findProject }: TimeEntrySchemaContext) {
  return z
    .object({
      projectId: z.string().min(1, "Choose a project."),
      taskId: z.string(),
      date: z.iso.date("Enter a valid date."),
      hours: z
        .string()
        .trim()
        .min(1, "Hours are required.")
        .refine((value) => {
          const hours = Number(value);
          return Number.isInteger(hours) && hours >= 0 && hours <= ENTRY_HOURS_MAX;
        }, `Hours must be a whole number from 0 to ${ENTRY_HOURS_MAX}.`),
      minutes: z.enum(ENTRY_MINUTE_OPTIONS),
      type: z.enum(TIME_ENTRY_TYPES),
      description: z
        .string()
        .trim()
        .min(1, "Description is required.")
        .max(
          DESCRIPTION_MAX_LENGTH,
          `Description can be at most ${DESCRIPTION_MAX_LENGTH} characters.`,
        ),
    })
    .superRefine((values, context) => {
      // The same duration rule as the service: more than 0, in steps of 15 minutes.
      const minutes = toMinutes(values.hours, values.minutes);
      const minutesError = checkEntryMinutes(minutes);
      if (minutesError) {
        context.addIssue({ code: "custom", message: minutesError, path: ["hours"] });
      } else if (minutes > MAX_MINUTES_PER_DAY) {
        context.addIssue({
          code: "custom",
          message: "Duration can be at most 24h.",
          path: ["hours"],
        });
      }

      const project = findProject(values.projectId);
      const dateError = project && checkEntryDate(values.date, project, today);
      if (dateError) {
        context.addIssue({ code: "custom", message: dateError, path: ["date"] });
      }
    });
}

export type TimeEntryFormValues = z.infer<ReturnType<typeof getTimeEntrySchema>>;

function toMinutes(hours: string, minutes: string): number {
  return Number(hours) * 60 + Number(minutes);
}

/** Empty form for a new entry on the given date. */
export function getNewEntryDefaults(date: string): TimeEntryFormValues {
  return {
    projectId: "",
    taskId: "",
    date,
    hours: "",
    minutes: "00",
    type: "BILLABLE",
    description: "",
  };
}

/** Form values of an existing entry; the rules allow only durations in steps of 15 minutes. */
export function getEditEntryDefaults(entry: TimeEntry): TimeEntryFormValues {
  const rest = String(entry.minutes % 60).padStart(2, "0");
  return {
    projectId: entry.projectId,
    taskId: entry.taskId ?? "",
    date: entry.date,
    hours: String(Math.floor(entry.minutes / 60)),
    minutes: ENTRY_MINUTE_OPTIONS.find((option) => option === rest) ?? "00",
    type: entry.type,
    description: entry.description,
  };
}

export function toTimeEntryInput(values: TimeEntryFormValues): TimeEntryInput {
  return {
    projectId: values.projectId,
    taskId: values.taskId || null,
    date: values.date,
    minutes: toMinutes(values.hours, values.minutes),
    type: values.type,
    description: values.description,
  };
}
