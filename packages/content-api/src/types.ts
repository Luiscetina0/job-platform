import type { User, UsersByOrg, Location } from "./payload-types";

// Create a custom types in payload
export type OrganizationUser = User & {
  role: UsersByOrg['role'];
  isAdmin: UsersByOrg['isAdmin'];
};

export type UserFormValues = Pick<User, 'email' | 'phone'> & Pick<UsersByOrg, 'role' | 'isAdmin'>;

// Re-export Location for consistency
export type { Location };