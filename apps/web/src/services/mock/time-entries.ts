import { addWeeks, getWeekStart, parseIsoDate, addDays, toIsoDate } from "@/lib/dates";
import { getLoggedMinutes, validateTimeEntry } from "@/lib/time-entry-rules";
import { mockUsers } from "@/services/mock/users";
import { findMockProject } from "@/services/projects-service";
import { findMockTask } from "@/services/tasks-service";
import type { TimeEntry, TimeEntryType } from "@/types/timesheet";

const { ana, bogdan, ivan, marko, sara } = mockUsers;

interface EntrySeed {
  projectId: string;
  taskId: string | null;
  minutes: number;
  type: TimeEntryType;
  description: string;
}

/** Entries of one weekday; index 0 is Monday, 4 is Friday (no weekend work). */
type WeekTemplate = EntrySeed[][];

const B: TimeEntryType = "BILLABLE";
const NB: TimeEntryType = "NON_BILLABLE";

/*
 * Bogdan is a member of Mobile App (p-2), Internal Tools (p-3) and the archived Legacy
 * Intranet (p-7). Internal Tools starts after these weeks and time must be logged within the
 * project period, so all his entries are on Mobile App.
 */

// 12 entries, 35h 00m (29h 30m billable, 5h 30m non-billable).
const bogdanWeekA: WeekTemplate = [
  [
    {
      projectId: "p-2",
      taskId: "t-16",
      minutes: 240,
      type: B,
      description: "Offline cache for projects",
    },
    { projectId: "p-2", taskId: null, minutes: 60, type: NB, description: "Sprint planning" },
    {
      projectId: "p-2",
      taskId: "t-13",
      minutes: 150,
      type: B,
      description: "Notification payloads",
    },
  ],
  [
    {
      projectId: "p-2",
      taskId: "t-16",
      minutes: 300,
      type: B,
      description: "Sync queue for offline changes",
    },
    {
      projectId: "p-2",
      taskId: "t-14",
      minutes: 120,
      type: B,
      description: "Fixed crash on login",
    },
  ],
  [
    {
      projectId: "p-2",
      taskId: "t-13",
      minutes: 270,
      type: B,
      description: "Integrated push provider",
    },
    {
      projectId: "p-2",
      taskId: null,
      minutes: 90,
      type: NB,
      description: "Technical design review",
    },
    { projectId: "p-2", taskId: null, minutes: 60, type: NB, description: "Reviewed PRs" },
  ],
  [
    {
      projectId: "p-2",
      taskId: "t-16",
      minutes: 360,
      type: B,
      description: "Conflict resolution for sync",
    },
    {
      projectId: "p-2",
      taskId: "t-15",
      minutes: 90,
      type: B,
      description: "Prepared screenshot layouts",
    },
  ],
  [
    { projectId: "p-2", taskId: "t-14", minutes: 240, type: B, description: "Beta feedback fixes" },
    {
      projectId: "p-2",
      taskId: null,
      minutes: 120,
      type: NB,
      description: "Updated documentation",
    },
  ],
];

// 11 entries, 34h 30m (28h 30m billable, 6h 00m non-billable).
const bogdanWeekB: WeekTemplate = [
  [
    {
      projectId: "p-2",
      taskId: "t-13",
      minutes: 300,
      type: B,
      description: "Notification settings screen",
    },
    { projectId: "p-2", taskId: null, minutes: 90, type: NB, description: "Sprint planning" },
  ],
  [
    {
      projectId: "p-2",
      taskId: "t-16",
      minutes: 330,
      type: B,
      description: "Offline mode for tasks",
    },
    {
      projectId: "p-2",
      taskId: "t-14",
      minutes: 150,
      type: B,
      description: "Fixed list scrolling issues",
    },
  ],
  [
    { projectId: "p-2", taskId: "t-16", minutes: 240, type: B, description: "Background sync" },
    {
      projectId: "p-2",
      taskId: null,
      minutes: 120,
      type: NB,
      description: "Architecture review",
    },
  ],
  [
    {
      projectId: "p-2",
      taskId: "t-13",
      minutes: 270,
      type: B,
      description: "Notification deep links",
    },
    {
      projectId: "p-2",
      taskId: "t-15",
      minutes: 120,
      type: B,
      description: "App store screenshots",
    },
    { projectId: "p-2", taskId: null, minutes: 60, type: NB, description: "Reviewed PRs" },
  ],
  [
    { projectId: "p-2", taskId: "t-14", minutes: 300, type: B, description: "Beta feedback fixes" },
    { projectId: "p-2", taskId: null, minutes: 90, type: NB, description: "Sprint retrospective" },
  ],
];

/*
 * A few entries of other members for Team Overview, on their projects:
 * Marko (E-commerce p-1, Mobile App p-2), Sara (p-1, p-2) and Ivan (p-2).
 */
const markoWeek: WeekTemplate = [
  [
    {
      projectId: "p-1",
      taskId: "t-12",
      minutes: 360,
      type: B,
      description: "Login and registration API",
    },
  ],
  [
    {
      projectId: "p-1",
      taskId: "t-11",
      minutes: 300,
      type: B,
      description: "Order tables and indexes",
    },
  ],
  [
    {
      projectId: "p-2",
      taskId: "t-13",
      minutes: 240,
      type: B,
      description: "Push notification backend",
    },
  ],
  [],
  [{ projectId: "p-1", taskId: null, minutes: 120, type: NB, description: "Code review" }],
];

const saraWeek: WeekTemplate = [
  [
    {
      projectId: "p-1",
      taskId: "t-9",
      minutes: 300,
      type: B,
      description: "Load tests for checkout",
    },
  ],
  [],
  [{ projectId: "p-2", taskId: "t-14", minutes: 240, type: B, description: "Verified beta fixes" }],
  [{ projectId: "p-1", taskId: null, minutes: 90, type: NB, description: "Test plan review" }],
  [],
];

const ivanWeek: WeekTemplate = [
  [{ projectId: "p-2", taskId: "t-15", minutes: 180, type: B, description: "Store listing copy" }],
  [
    {
      projectId: "p-2",
      taskId: null,
      minutes: 240,
      type: NB,
      description: "Release planning",
    },
  ],
  [],
  [{ projectId: "p-2", taskId: null, minutes: 120, type: NB, description: "Stakeholder sync" }],
  [],
];

// Ana works on E-commerce Platform (p-1) and CRM System (p-5).
const anaWeek: WeekTemplate = [
  [
    {
      projectId: "p-1",
      taskId: "t-8",
      minutes: 300,
      type: B,
      description: "Checkout layout fixes",
    },
    { projectId: "p-5", taskId: null, minutes: 60, type: NB, description: "CRM sprint planning" },
  ],
  [
    {
      projectId: "p-5",
      taskId: "t-27",
      minutes: 360,
      type: B,
      description: "Pipeline drag and drop",
    },
  ],
  [
    { projectId: "p-1", taskId: "t-1", minutes: 240, type: B, description: "Catalog wireframes" },
    { projectId: "p-5", taskId: "t-25", minutes: 120, type: B, description: "Lead scoring draft" },
  ],
  [
    { projectId: "p-5", taskId: "t-27", minutes: 300, type: B, description: "Deal cards" },
    { projectId: "p-1", taskId: null, minutes: 60, type: NB, description: "Design review" },
  ],
  [{ projectId: "p-1", taskId: "t-8", minutes: 180, type: B, description: "Small screen QA" }],
];

interface WeekPlan {
  userId: string;
  /** 0 is the current week, 1 the previous one... */
  weeksAgo: number;
  template: WeekTemplate;
}

const plans: WeekPlan[] = [
  { userId: bogdan.id, weeksAgo: 3, template: bogdanWeekA },
  { userId: bogdan.id, weeksAgo: 2, template: bogdanWeekB },
  { userId: bogdan.id, weeksAgo: 1, template: bogdanWeekA },
  { userId: bogdan.id, weeksAgo: 0, template: bogdanWeekB },
  { userId: marko.id, weeksAgo: 1, template: markoWeek },
  { userId: marko.id, weeksAgo: 0, template: markoWeek },
  { userId: sara.id, weeksAgo: 1, template: saraWeek },
  { userId: sara.id, weeksAgo: 0, template: saraWeek },
  { userId: ivan.id, weeksAgo: 1, template: ivanWeek },
  { userId: ana.id, weeksAgo: 1, template: anaWeek },
  { userId: ana.id, weeksAgo: 0, template: anaWeek },
];

/**
 * The same rules the service and the API check when an entry is saved (lib/time-entry-rules.ts),
 * against the entries built so far; broken mock data fails loudly.
 */
function assertValidSeed(
  entries: TimeEntry[],
  userId: string,
  date: string,
  today: string,
  seed: EntrySeed,
): void {
  const error = validateTimeEntry(
    { ...seed, date },
    {
      userId,
      project: findMockProject(seed.projectId),
      task: seed.taskId ? findMockTask(seed.taskId) : undefined,
      today,
      loggedMinutes: getLoggedMinutes(entries, userId, date),
    },
  );
  if (error) {
    throw new Error(`Mock time entry of ${userId} on ${date} (${seed.description}): ${error}`);
  }
}

function buildEntries(): TimeEntry[] {
  const today = toIsoDate(new Date());
  const currentWeekStart = getWeekStart(today);
  const entries: TimeEntry[] = [];

  // Oldest first, so ids follow the order the entries were logged in.
  const ordered = plans.toSorted((a, b) => b.weeksAgo - a.weeksAgo);
  for (const { userId, weeksAgo, template } of ordered) {
    const weekStart = parseIsoDate(addWeeks(currentWeekStart, -weeksAgo));
    template.forEach((daySeeds, weekday) => {
      const date = toIsoDate(addDays(weekStart, weekday));
      // The current week only up to today.
      if (date > today) return;

      for (const seed of daySeeds) {
        assertValidSeed(entries, userId, date, today, seed);
        entries.push({ id: `te-${entries.length + 1}`, userId, date, ...seed });
      }
    });
  }

  return entries;
}

/** Mock time entries, relative to today (the current week and up to 3 weeks back). */
export const mockTimeEntries: TimeEntry[] = buildEntries();
