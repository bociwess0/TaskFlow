import { mockUserRecords } from "@/services/mock/users";
import type { User } from "@/types/user";

/*
 * The users "table" of the mock backend. Every mock service reads and changes users here, so a
 * change (e.g. a new name in Profile) is the same for the signed-in user, the team list and
 * resources.
 */

let users: User[] = Object.values(mockUserRecords);

export function listStoredUsers(): User[] {
  return users;
}

export function findStoredUser(id: string): User | undefined {
  return users.find((user) => user.id === id);
}

export function addStoredUser(user: User): void {
  users = [...users, user];
}

let nextUserNumber = users.length + 1;

/** Id for a new user (invitation or registration). */
export function createUserId(): string {
  return `u-${nextUserNumber++}`;
}

/**
 * True when a user (other than exceptUserId) already has the e-mail, case-insensitive. The same
 * rule for invitations, registration and changing your own e-mail.
 */
export function isEmailTaken(email: string, exceptUserId?: string): boolean {
  const normalized = email.trim().toLowerCase();
  return users.some((user) => user.id !== exceptUserId && user.email.toLowerCase() === normalized);
}

/** Replaces the stored user with the same id. */
export function saveStoredUser(updated: User): void {
  users = users.map((user) => (user.id === updated.id ? updated : user));
}
