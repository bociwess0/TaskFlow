import { findStoredUser } from "@/services/mock/user-store";
import { mockUserRecords } from "@/services/mock/users";
import { mockResponse } from "@/services/mock-response";
import type { User } from "@/types/user";

/** The signed-in user of the mock backend; read from the user store, so changes show up. */
const CURRENT_USER_ID = mockUserRecords.bogdan.id;

/** For other mock services that act as the signed-in user (e.g. comment author). */
export function getMockCurrentUser(): User {
  const user = findStoredUser(CURRENT_USER_ID);
  if (!user) {
    throw new Error("Mock signed-in user is missing from the user store");
  }
  return user;
}

export function getCurrentUser(): Promise<User> {
  return mockResponse(getMockCurrentUser());
}
