export interface RoleUser {
  role?: string | null;
}

export function isAdminUser(user: RoleUser | null | undefined): boolean {
  return user?.role === "admin";
}
