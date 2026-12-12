import { minutesAgo } from "@/services/mock/dates";
import { mockUsers } from "@/services/mock/users";
import type { Notification } from "@/types/notification";

/** A notification on the "server", with the user it belongs to. */
export interface NotificationRecord extends Notification {
  userId: string;
}

const { ana, bogdan, ivan, marko, sara } = mockUsers;

const HOUR = 60;
const DAY = 24 * HOUR;

/** A read notification was opened a little after it arrived. */
function readAfter(minutesAgoValue: number): string {
  return minutesAgo(Math.max(minutesAgoValue - 30, 1));
}

/*
 * Notifications of Bogdan (admin), Ivan (project manager) and Ana (team member), relative to
 * now. Links point to real projects, tasks and Resources. OVERALLOCATION goes only to admins and
 * to the PM of the member's projects: Ana (120%) is on E-commerce and CRM, both led by Bogdan,
 * and nobody on Ivan's projects is overallocated, so only Bogdan gets it.
 */
export const mockNotifications: NotificationRecord[] = [
  // Bogdan: 3 unread
  {
    id: "n-1",
    userId: bogdan.id,
    type: "TASK_ASSIGNED",
    title: "New task assigned",
    message: "Ivan Stojanovic assigned you API integration on Mobile App.",
    actor: ivan,
    link: "/projects/p-2/board?task=t-17",
    createdAt: minutesAgo(25),
    readAt: null,
  },
  {
    id: "n-2",
    userId: bogdan.id,
    type: "OVERALLOCATION",
    title: "Ana Markovic is overallocated",
    message: "Ana is at 120% this week: E-commerce Platform 70% and CRM System 50%.",
    actor: null,
    link: "/resources",
    createdAt: minutesAgo(2 * HOUR),
    readAt: null,
  },
  {
    id: "n-3",
    userId: bogdan.id,
    type: "DEADLINE_SOON",
    title: "Deadline in 3 days",
    message: "API integration on Mobile App is due in 3 days.",
    actor: null,
    link: "/projects/p-2/board?task=t-17",
    createdAt: minutesAgo(5 * HOUR),
    readAt: null,
  },
  {
    id: "n-4",
    userId: bogdan.id,
    type: "COMMENT_ADDED",
    title: "New comment",
    message: "Sara Jovanovic commented on Beta feedback fixes.",
    actor: sara,
    link: "/projects/p-2/board?task=t-14",
    createdAt: minutesAgo(DAY + 2 * HOUR),
    readAt: readAfter(DAY + 2 * HOUR),
  },
  {
    id: "n-5",
    userId: bogdan.id,
    type: "PROJECT_ACTIVITY",
    title: "Task moved to Review",
    message: "Ivan Stojanovic moved App store screenshots to Review on Mobile App.",
    actor: ivan,
    link: "/projects/p-2/board?task=t-15",
    createdAt: minutesAgo(2 * DAY + 3 * HOUR),
    readAt: readAfter(2 * DAY + 3 * HOUR),
  },
  {
    id: "n-6",
    userId: bogdan.id,
    type: "TASK_UPDATED",
    title: "Due date changed",
    message: "Ivan Stojanovic changed the due date of Architecture draft on Internal Tools.",
    actor: ivan,
    link: "/projects/p-3/board?task=t-21",
    createdAt: minutesAgo(4 * DAY),
    readAt: readAfter(4 * DAY),
  },

  // Ivan: 3 unread
  {
    id: "n-7",
    userId: ivan.id,
    type: "COMMENT_ADDED",
    title: "New comment",
    message: "Bogdan Djordjevic commented on Release checklist.",
    actor: bogdan,
    link: "/projects/p-2/board?task=t-19",
    createdAt: minutesAgo(10),
    readAt: null,
  },
  {
    id: "n-8",
    userId: ivan.id,
    type: "DEADLINE_SOON",
    title: "Deadline in 6 days",
    message: "App store screenshots on Mobile App is due in 6 days.",
    actor: null,
    link: "/projects/p-2/board?task=t-15",
    createdAt: minutesAgo(3 * HOUR),
    readAt: null,
  },
  {
    id: "n-9",
    userId: ivan.id,
    type: "TASK_UPDATED",
    title: "Task updated",
    message: "Sara Jovanovic updated the description of Beta feedback fixes.",
    actor: sara,
    link: "/projects/p-2/board?task=t-14",
    createdAt: minutesAgo(DAY + 4 * HOUR),
    readAt: null,
  },
  {
    id: "n-10",
    userId: ivan.id,
    type: "PROJECT_ACTIVITY",
    title: "New task on Internal Tools",
    message: "Bogdan Djordjevic created Architecture draft on Internal Tools.",
    actor: bogdan,
    link: "/projects/p-3/board?task=t-21",
    createdAt: minutesAgo(3 * DAY),
    readAt: readAfter(3 * DAY),
  },
  {
    id: "n-11",
    userId: ivan.id,
    type: "TASK_ASSIGNED",
    title: "New task assigned",
    message: "Bogdan Djordjevic assigned you Gather requirements on Internal Tools.",
    actor: bogdan,
    link: "/projects/p-3/board?task=t-20",
    createdAt: minutesAgo(4 * DAY + 2 * HOUR),
    readAt: readAfter(4 * DAY + 2 * HOUR),
  },

  // Ana: 2 unread
  {
    id: "n-12",
    userId: ana.id,
    type: "TASK_UPDATED",
    title: "Priority changed",
    message: "Bogdan Djordjevic changed the priority of Lead scoring rules to Urgent.",
    actor: bogdan,
    link: "/projects/p-5/board?task=t-25",
    createdAt: minutesAgo(40),
    readAt: null,
  },
  {
    id: "n-13",
    userId: ana.id,
    type: "DEADLINE_SOON",
    title: "Deadline in 5 days",
    message: "Sales pipeline board on CRM System is due in 5 days.",
    actor: null,
    link: "/projects/p-5/board?task=t-27",
    createdAt: minutesAgo(HOUR + 15),
    readAt: null,
  },
  {
    id: "n-14",
    userId: ana.id,
    type: "DEADLINE_SOON",
    title: "Task overdue",
    message: "Mobile responsive design on E-commerce Platform is past its due date.",
    actor: null,
    link: "/projects/p-1/board?task=t-8",
    createdAt: minutesAgo(DAY + HOUR),
    readAt: readAfter(DAY + HOUR),
  },
  {
    id: "n-15",
    userId: ana.id,
    type: "COMMENT_ADDED",
    title: "New comment",
    message: "Marko Petrovic commented on Mobile responsive design.",
    actor: marko,
    link: "/projects/p-1/board?task=t-8",
    createdAt: minutesAgo(2 * DAY),
    readAt: readAfter(2 * DAY),
  },
  {
    id: "n-16",
    userId: ana.id,
    type: "PROJECT_ACTIVITY",
    title: "Added to a project",
    message: "Bogdan Djordjevic added you to CRM System as Frontend Developer.",
    actor: bogdan,
    link: "/projects/p-5",
    createdAt: minutesAgo(10 * DAY),
    readAt: readAfter(10 * DAY),
  },
  {
    id: "n-17",
    userId: ana.id,
    type: "TASK_ASSIGNED",
    title: "New task assigned",
    message: "Bogdan Djordjevic assigned you Lead scoring rules on CRM System.",
    actor: bogdan,
    link: "/projects/p-5/board?task=t-25",
    createdAt: minutesAgo(13 * DAY),
    readAt: readAfter(13 * DAY),
  },
];
