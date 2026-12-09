import type { Role } from "@/types/user";

/** Body of POST /auth/login. */
export interface SignInInput {
  email: string;
  password: string;
}

/** A demo account the login page offers while the app runs on mock data. */
export interface DemoAccount {
  name: string;
  email: string;
  role: Role;
  password: string;
}
