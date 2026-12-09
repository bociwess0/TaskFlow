import type { Project } from "@/types/project";
import type { User } from "@/types/user";

/*
 * Who leads which project (the second level of access control). The API checks the same rules;
 * the frontend uses them to show only what the user may see.
 */

type AccessUser = Pick<User, "id" | "role">;
type ManagedProject = Pick<Project, "managerId">;

/** An admin manages every project, a project manager only the projects they lead. */
export function managesProject(user: AccessUser, project: ManagedProject): boolean {
  if (user.role === "ADMIN") return true;
  return user.role === "PROJECT_MANAGER" && project.managerId === user.id;
}

/** Projects the user manages: all for an admin, the led ones for a PM, none for a team member. */
export function getManagedProjects<T extends ManagedProject>(user: AccessUser, projects: T[]): T[] {
  return projects.filter((project) => managesProject(user, project));
}

/** Team timesheets (Team Overview) are for admins and project managers. */
export function canSeeTeamTimesheets(user: Pick<User, "role">): boolean {
  return user.role === "ADMIN" || user.role === "PROJECT_MANAGER";
}

/** Admins and project managers see everyone's utilization; a team member sees only their own. */
export function canSeeAllResources(user: Pick<User, "role">): boolean {
  return user.role === "ADMIN" || user.role === "PROJECT_MANAGER";
}

/**
 * Allocating members is for admins and project managers, on projects they manage
 * (see managesProject for a specific project).
 */
export function canAllocateResources(user: Pick<User, "role">): boolean {
  return user.role === "ADMIN" || user.role === "PROJECT_MANAGER";
}
