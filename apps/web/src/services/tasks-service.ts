import { compareMyTasks, filterMyTasks } from "@/lib/task-filters";
import { toIsoDate } from "@/lib/dates";
import { applyTaskMove, compareTasks, getCompletedAt } from "@/lib/task-move";
import { ApiError } from "@/services/api-error";
import { getMockCurrentUser } from "@/services/auth-service";
import { dateFromToday, minutesAgo } from "@/services/mock/dates";
import { mockUsers } from "@/services/mock/users";
import { mockError, mockResponse } from "@/services/mock-response";
import { findMockProject, listMockProjects } from "@/services/projects-service";
import type {
  CreateCommentInput,
  CreateTaskInput,
  MyTask,
  MyTaskFilters,
  MyTaskList,
  Task,
  TaskComment,
  TaskMove,
  UpdateTaskInput,
} from "@/types/task";

const { ana, bogdan, ivan, jelena, marko, nikola, sara } = mockUsers;

let tasks: Task[] = [
  // E-commerce Platform (p-1), as on the Kanban design
  {
    id: "t-1",
    projectId: "p-1",
    title: "Create wireframes",
    description: "Low-fidelity wireframes for the catalog, product and checkout pages.",
    status: "TODO",
    priority: "HIGH",
    labels: ["design"],
    assignee: ana,
    dueDate: dateFromToday(9),
    estimatedHours: 12,
    position: 0,
    createdAt: dateFromToday(-12),
    completedAt: null,
  },
  {
    id: "t-2",
    projectId: "p-1",
    title: "Setup development environment",
    description: "Docker setup, environment variables and onboarding notes for the team.",
    status: "TODO",
    priority: "MEDIUM",
    labels: ["development"],
    assignee: marko,
    dueDate: dateFromToday(10),
    estimatedHours: 6,
    position: 1,
    createdAt: dateFromToday(-11),
    completedAt: null,
  },
  {
    id: "t-3",
    projectId: "p-1",
    title: "Write technical specification",
    description: "",
    status: "TODO",
    priority: "MEDIUM",
    labels: ["documentation"],
    assignee: jelena,
    dueDate: dateFromToday(12),
    estimatedHours: 8,
    position: 2,
    createdAt: dateFromToday(-10),
    completedAt: null,
  },
  {
    id: "t-4",
    projectId: "p-1",
    title: "Research competitors",
    description: "Compare checkout flows and pricing pages of the top five competitors.",
    status: "TODO",
    priority: "LOW",
    labels: ["research"],
    assignee: jelena,
    dueDate: dateFromToday(14),
    estimatedHours: null,
    position: 3,
    createdAt: dateFromToday(-9),
    completedAt: null,
  },
  {
    id: "t-5",
    projectId: "p-1",
    title: "Design system components",
    description: "Buttons, inputs, cards and badges in Figma, matched with Tailwind tokens.",
    status: "IN_PROGRESS",
    priority: "HIGH",
    labels: ["design"],
    assignee: sara,
    dueDate: dateFromToday(8),
    estimatedHours: 16,
    position: 0,
    createdAt: dateFromToday(-15),
    completedAt: null,
  },
  {
    id: "t-6",
    projectId: "p-1",
    title: "Homepage implementation",
    description: "Hero, featured products and newsletter sections.",
    status: "IN_PROGRESS",
    priority: "URGENT",
    labels: ["development"],
    assignee: nikola,
    dueDate: dateFromToday(11),
    estimatedHours: 20,
    position: 1,
    createdAt: dateFromToday(-14),
    completedAt: null,
  },
  {
    id: "t-7",
    projectId: "p-1",
    title: "SEO optimization",
    description: "",
    status: "IN_PROGRESS",
    priority: "MEDIUM",
    labels: ["marketing"],
    assignee: sara,
    dueDate: dateFromToday(15),
    estimatedHours: 6,
    position: 2,
    createdAt: dateFromToday(-13),
    completedAt: null,
  },
  {
    id: "t-8",
    projectId: "p-1",
    title: "Mobile responsive design",
    description: "Check every page on small screens and fix layout issues.",
    status: "REVIEW",
    priority: "HIGH",
    labels: ["design"],
    assignee: ana,
    // Overdue, so the board can show a late task
    dueDate: dateFromToday(-1),
    estimatedHours: 10,
    position: 0,
    createdAt: dateFromToday(-18),
    completedAt: null,
  },
  {
    id: "t-9",
    projectId: "p-1",
    title: "Performance testing",
    description: "Lighthouse and load tests for the catalog and checkout.",
    status: "REVIEW",
    priority: "MEDIUM",
    labels: ["testing"],
    assignee: marko,
    dueDate: dateFromToday(13),
    estimatedHours: 8,
    position: 1,
    createdAt: dateFromToday(-16),
    completedAt: null,
  },
  {
    id: "t-10",
    projectId: "p-1",
    title: "Project setup",
    description: "Repository, CI pipeline and code style.",
    status: "DONE",
    priority: "HIGH",
    labels: ["development"],
    assignee: marko,
    dueDate: dateFromToday(-18),
    estimatedHours: 4,
    position: 0,
    createdAt: dateFromToday(-22),
    completedAt: dateFromToday(-19),
  },
  {
    id: "t-11",
    projectId: "p-1",
    title: "Database schema",
    description: "",
    status: "DONE",
    priority: "HIGH",
    labels: ["backend"],
    assignee: nikola,
    dueDate: dateFromToday(-12),
    estimatedHours: 8,
    position: 1,
    createdAt: dateFromToday(-21),
    completedAt: dateFromToday(-12),
  },
  {
    id: "t-12",
    projectId: "p-1",
    title: "User authentication",
    description: "Sign up, login and password reset with JWT.",
    status: "DONE",
    priority: "URGENT",
    labels: ["backend"],
    assignee: marko,
    dueDate: dateFromToday(-5),
    estimatedHours: 12,
    position: 2,
    createdAt: dateFromToday(-20),
    completedAt: dateFromToday(-6),
  },

  // Mobile App (p-2)
  {
    id: "t-13",
    projectId: "p-2",
    title: "Push notification service",
    description: "",
    status: "TODO",
    priority: "MEDIUM",
    labels: ["backend"],
    assignee: null,
    dueDate: dateFromToday(20),
    estimatedHours: null,
    position: 0,
    createdAt: dateFromToday(-6),
    completedAt: null,
  },
  {
    id: "t-14",
    projectId: "p-2",
    title: "Beta feedback fixes",
    description: "Fix issues reported by beta testers.",
    status: "IN_PROGRESS",
    priority: "HIGH",
    labels: ["development"],
    assignee: sara,
    dueDate: dateFromToday(4),
    estimatedHours: 10,
    position: 0,
    createdAt: dateFromToday(-8),
    completedAt: null,
  },
  {
    id: "t-15",
    projectId: "p-2",
    title: "App store screenshots",
    description: "",
    status: "REVIEW",
    priority: "LOW",
    labels: ["design"],
    assignee: ivan,
    dueDate: dateFromToday(6),
    estimatedHours: 3,
    position: 0,
    createdAt: dateFromToday(-7),
    completedAt: null,
  },
  {
    id: "t-16",
    projectId: "p-2",
    title: "Offline mode",
    description: "",
    status: "DONE",
    priority: "MEDIUM",
    labels: ["development"],
    assignee: bogdan,
    dueDate: dateFromToday(-3),
    estimatedHours: 14,
    position: 0,
    createdAt: dateFromToday(-30),
    completedAt: dateFromToday(-3),
  },
  {
    id: "t-17",
    projectId: "p-2",
    title: "API integration",
    description: "Connect the app screens to the new REST endpoints.",
    status: "IN_PROGRESS",
    priority: "HIGH",
    labels: ["development"],
    assignee: bogdan,
    dueDate: dateFromToday(3),
    estimatedHours: 12,
    position: 1,
    createdAt: dateFromToday(-9),
    completedAt: null,
  },
  {
    id: "t-18",
    projectId: "p-2",
    title: "Crash reporting setup",
    description: "",
    status: "TODO",
    priority: "MEDIUM",
    labels: ["development"],
    assignee: bogdan,
    // Overdue, so My Tasks and Reports have a late task of Bogdan's
    dueDate: dateFromToday(-2),
    estimatedHours: 4,
    position: 1,
    createdAt: dateFromToday(-10),
    completedAt: null,
  },
  {
    id: "t-19",
    projectId: "p-2",
    title: "Release checklist",
    description: "Store listing, privacy policy and release notes.",
    status: "TODO",
    priority: "MEDIUM",
    labels: ["documentation"],
    assignee: ivan,
    dueDate: dateFromToday(16),
    estimatedHours: 3,
    position: 2,
    createdAt: dateFromToday(-5),
    completedAt: null,
  },

  // Internal Tools (p-3), still in planning
  {
    id: "t-20",
    projectId: "p-3",
    title: "Gather requirements",
    description: "Interview team leads about reporting, onboarding and asset tracking.",
    status: "IN_PROGRESS",
    priority: "HIGH",
    labels: ["research"],
    assignee: ivan,
    dueDate: dateFromToday(8),
    estimatedHours: 10,
    position: 0,
    createdAt: dateFromToday(-4),
    completedAt: null,
  },
  {
    id: "t-21",
    projectId: "p-3",
    title: "Architecture draft",
    description: "",
    status: "TODO",
    priority: "MEDIUM",
    labels: ["documentation"],
    assignee: bogdan,
    dueDate: dateFromToday(20),
    estimatedHours: 8,
    position: 0,
    createdAt: dateFromToday(-3),
    completedAt: null,
  },
  {
    id: "t-22",
    projectId: "p-3",
    title: "Asset inventory audit",
    description: "",
    status: "TODO",
    priority: "LOW",
    labels: ["research"],
    assignee: nikola,
    dueDate: null,
    estimatedHours: null,
    position: 1,
    createdAt: dateFromToday(-3),
    completedAt: null,
  },

  // Marketing Website (p-4), completed
  {
    id: "t-23",
    projectId: "p-4",
    title: "CMS training",
    description: "Show the marketing team how to publish pages.",
    status: "DONE",
    priority: "LOW",
    labels: ["documentation"],
    assignee: ana,
    dueDate: dateFromToday(-14),
    estimatedHours: 3,
    position: 0,
    createdAt: dateFromToday(-40),
    completedAt: dateFromToday(-15),
  },
  {
    id: "t-24",
    projectId: "p-4",
    title: "Website launch",
    description: "",
    status: "DONE",
    priority: "HIGH",
    labels: ["development"],
    assignee: jelena,
    dueDate: dateFromToday(-10),
    estimatedHours: 6,
    position: 1,
    createdAt: dateFromToday(-35),
    completedAt: dateFromToday(-10),
  },

  // CRM System (p-5)
  {
    id: "t-25",
    projectId: "p-5",
    title: "Lead scoring rules",
    description: "Score leads by company size, activity and source.",
    status: "TODO",
    priority: "URGENT",
    labels: ["backend"],
    assignee: ana,
    // Overdue, so Ana has a late task too
    dueDate: dateFromToday(-3),
    estimatedHours: 8,
    position: 0,
    createdAt: dateFromToday(-14),
    completedAt: null,
  },
  {
    id: "t-26",
    projectId: "p-5",
    title: "Pipeline regression tests",
    description: "",
    status: "TODO",
    priority: "MEDIUM",
    labels: ["testing"],
    assignee: sara,
    dueDate: dateFromToday(2),
    estimatedHours: 5,
    position: 1,
    createdAt: dateFromToday(-6),
    completedAt: null,
  },
  {
    id: "t-27",
    projectId: "p-5",
    title: "Sales pipeline board",
    description: "Drag and drop deals between pipeline stages.",
    status: "IN_PROGRESS",
    priority: "HIGH",
    labels: ["development"],
    assignee: ana,
    dueDate: dateFromToday(5),
    estimatedHours: 16,
    position: 0,
    createdAt: dateFromToday(-12),
    completedAt: null,
  },
  {
    id: "t-28",
    projectId: "p-5",
    title: "Contact import",
    description: "Import contacts from CSV files.",
    status: "DONE",
    priority: "MEDIUM",
    labels: ["development"],
    assignee: ana,
    dueDate: dateFromToday(-6),
    estimatedHours: 6,
    position: 0,
    createdAt: dateFromToday(-25),
    completedAt: dateFromToday(-7),
  },

  // HR Portal (p-6), on hold
  {
    id: "t-29",
    projectId: "p-6",
    title: "HR requirements review",
    description: "",
    status: "REVIEW",
    priority: "LOW",
    labels: ["documentation"],
    assignee: ivan,
    dueDate: dateFromToday(-4),
    estimatedHours: 2,
    position: 0,
    createdAt: dateFromToday(-20),
    completedAt: null,
  },
  {
    id: "t-30",
    projectId: "p-6",
    title: "Leave request form",
    description: "",
    status: "TODO",
    priority: "MEDIUM",
    labels: ["development"],
    assignee: marko,
    dueDate: dateFromToday(60),
    estimatedHours: 10,
    position: 0,
    createdAt: dateFromToday(-20),
    completedAt: null,
  },

  // Legacy Intranet (p-7), archived: its tasks are left out of My Tasks
  {
    id: "t-31",
    projectId: "p-7",
    title: "Export old intranet pages",
    description: "",
    status: "TODO",
    priority: "LOW",
    labels: [],
    assignee: bogdan,
    dueDate: null,
    estimatedHours: null,
    position: 0,
    createdAt: dateFromToday(-210),
    completedAt: null,
  },
];

/** For other mock services that read tasks (calendar, reports, dashboard). */
export function listMockTasks(): Task[] {
  return tasks;
}

/** For other mock services that need a task (e.g. task titles of time entries). */
export function findMockTask(id: string): Task | undefined {
  return tasks.find((task) => task.id === id);
}

/**
 * Tasks of one project, ordered by status column and position.
 * Rejects with a 404 ApiError for an unknown project, the same way the API will respond.
 */
export function getProjectTasks(projectId: string): Promise<Task[]> {
  if (!findMockProject(projectId)) {
    return mockError(new ApiError(404, `Project ${projectId} not found`));
  }

  // Copies, so later mock changes never mutate data already handed to the UI.
  const result = tasks
    .filter((task) => task.projectId === projectId)
    .sort(compareTasks)
    .map((task) => ({ ...task }));

  return mockResponse(result);
}

/**
 * The signed-in user's tasks on projects that aren't archived, with project names
 * (GET /tasks/me?q=&status=&priority=&projectId=&due=). Without a status only open tasks are
 * returned; status=all includes done ones. Filtered and sorted on the "server" like the API:
 * done tasks last, and within each group nearest due date first, tasks without one last.
 */
export function getMyTasks(params: MyTaskFilters = {}): Promise<MyTaskList> {
  const userId = getMockCurrentUser().id;
  const projects = new Map(
    listMockProjects()
      .filter((project) => project.status !== "ARCHIVED")
      .map((project) => [project.id, project]),
  );

  const mine = tasks.flatMap((task): MyTask[] => {
    const project = projects.get(task.projectId);
    return task.assignee?.id === userId && project ? [{ ...task, projectName: project.name }] : [];
  });

  const projectOptions = [...new Set(mine.map((task) => task.projectId))]
    .flatMap((id) => {
      const project = projects.get(id);
      return project ? [{ id: project.id, name: project.name }] : [];
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  return mockResponse({
    tasks: filterMyTasks(mine, params).sort(compareMyTasks),
    projects: projectOptions,
  });
}

/**
 * Moves a task to another column and/or position (PATCH /tasks/:id/move).
 * Like the API, it renumbers positions in the old and the new column.
 */
export function moveTask(move: TaskMove): Promise<Task> {
  const task = tasks.find((item) => item.id === move.taskId);
  if (!task) {
    return mockError(new ApiError(404, `Task ${move.taskId} not found`));
  }

  const completedAt = getCompletedAt(task, move.status, toIsoDate(new Date()));
  const projectTasks = applyTaskMove(
    tasks.filter((item) => item.projectId === task.projectId),
    move,
  ).map((item) => (item.id === move.taskId ? { ...item, completedAt } : item));
  tasks = [...tasks.filter((item) => item.projectId !== task.projectId), ...projectTasks];

  const updated = projectTasks.find((item) => item.id === move.taskId) ?? task;
  return mockResponse({ ...updated });
}

/** Id for the next created task; mock tasks use t-1 … t-31. */
let nextTaskNumber = 32;

/**
 * Creates a task at the end of its status column (POST /projects/:id/tasks).
 * Like the API: 404 for an unknown project, 400 when the assignee isn't a project member.
 */
export function createTask(input: CreateTaskInput): Promise<Task> {
  const project = findMockProject(input.projectId);
  if (!project) {
    return mockError(new ApiError(404, `Project ${input.projectId} not found`));
  }

  const assignee = input.assigneeId
    ? project.members.find((member) => member.id === input.assigneeId)
    : null;
  if (assignee === undefined) {
    return mockError(new ApiError(400, "The assignee must be a member of the project."));
  }

  const task: Task = {
    id: `t-${nextTaskNumber++}`,
    projectId: input.projectId,
    title: input.title,
    description: input.description,
    status: input.status,
    priority: input.priority,
    labels: input.labels,
    assignee,
    dueDate: input.dueDate,
    estimatedHours: input.estimatedHours,
    position: tasks.filter(
      (item) => item.projectId === input.projectId && item.status === input.status,
    ).length,
    createdAt: dateFromToday(0),
    completedAt: input.status === "DONE" ? dateFromToday(0) : null,
  };
  tasks = [...tasks, task];

  return mockResponse({ ...task });
}

/**
 * Updates a task's details (PATCH /tasks/:id). A new status moves the task to the end of
 * that column and renumbers both columns, the same as a move on the board.
 * Like the API: 404 for an unknown task, 400 when the assignee isn't a project member.
 */
export function updateTask({ taskId, ...input }: UpdateTaskInput): Promise<Task> {
  const task = tasks.find((item) => item.id === taskId);
  if (!task) {
    return mockError(new ApiError(404, `Task ${taskId} not found`));
  }

  const project = findMockProject(task.projectId);
  const assignee = input.assigneeId
    ? project?.members.find((member) => member.id === input.assigneeId)
    : null;
  if (assignee === undefined) {
    return mockError(new ApiError(400, "The assignee must be a member of the project."));
  }

  let projectTasks = tasks.filter((item) => item.projectId === task.projectId);
  if (input.status !== task.status) {
    const targetCount = projectTasks.filter((item) => item.status === input.status).length;
    projectTasks = applyTaskMove(projectTasks, {
      taskId,
      status: input.status,
      position: targetCount,
    });
  }

  const moved = projectTasks.find((item) => item.id === taskId) ?? task;
  const updated: Task = {
    ...moved,
    completedAt: getCompletedAt(task, input.status, toIsoDate(new Date())),
    title: input.title,
    description: input.description,
    priority: input.priority,
    labels: input.labels,
    assignee,
    dueDate: input.dueDate,
    estimatedHours: input.estimatedHours,
  };
  tasks = [
    ...tasks.filter((item) => item.projectId !== task.projectId),
    ...projectTasks.map((item) => (item.id === taskId ? updated : item)),
  ];

  return mockResponse({ ...updated });
}

let comments: TaskComment[] = [
  {
    id: "c-1",
    taskId: "t-5",
    author: jelena,
    content: "I added the button and input variants to Figma. Can someone check the focus states?",
    createdAt: minutesAgo(3 * 24 * 60),
  },
  {
    id: "c-2",
    taskId: "t-5",
    author: sara,
    content: "Looks good. The disabled state needs a bit more contrast, I'll update it today.",
    createdAt: minutesAgo(26 * 60),
  },
  {
    id: "c-3",
    taskId: "t-5",
    author: ana,
    content: "Badges are done too, so cards can use them now.",
    createdAt: minutesAgo(45),
  },
  {
    id: "c-4",
    taskId: "t-6",
    author: nikola,
    content: "Hero section is in. Waiting for final product photos for the featured grid.",
    createdAt: minutesAgo(5 * 60),
  },
  {
    id: "c-5",
    taskId: "t-8",
    author: marko,
    content: "Checkout breaks below 360px, the summary box overflows.",
    createdAt: minutesAgo(2 * 24 * 60),
  },
  {
    id: "c-6",
    taskId: "t-8",
    author: ana,
    content: "Fixed it, ready for another look.",
    createdAt: minutesAgo(20 * 60),
  },
  {
    id: "c-7",
    taskId: "t-1",
    author: jelena,
    content: "Please include the empty cart state in the wireframes.",
    createdAt: minutesAgo(4 * 24 * 60),
  },
];

/**
 * Comments of one task, oldest first.
 * Rejects with a 404 ApiError for an unknown task, the same way the API will respond.
 */
export function getTaskComments(taskId: string): Promise<TaskComment[]> {
  if (!tasks.some((task) => task.id === taskId)) {
    return mockError(new ApiError(404, `Task ${taskId} not found`));
  }

  const result = comments
    .filter((comment) => comment.taskId === taskId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map((comment) => ({ ...comment }));

  return mockResponse(result);
}

/** All mock comments, for other mock services (e.g. Dashboard activity). */
export function listMockComments(): TaskComment[] {
  return comments;
}

/** Id for the next added comment; mock comments use c-1 … c-7. */
let nextCommentNumber = 8;

/**
 * Adds a comment by the signed-in user (POST /tasks/:id/comments).
 * Like the API: 404 for an unknown task. The mock user is an Admin, who may comment on any
 * project, so there is no permission check here.
 */
export function addTaskComment({ taskId, content }: CreateCommentInput): Promise<TaskComment> {
  if (!tasks.some((task) => task.id === taskId)) {
    return mockError(new ApiError(404, `Task ${taskId} not found`));
  }

  const { id, name, avatarUrl } = getMockCurrentUser();
  const comment: TaskComment = {
    id: `c-${nextCommentNumber++}`,
    taskId,
    author: { id, name, avatarUrl },
    content,
    createdAt: new Date().toISOString(),
  };
  comments = [...comments, comment];

  return mockResponse({ ...comment });
}
