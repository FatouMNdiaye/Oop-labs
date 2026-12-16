import type { Role } from "../domain/Role";

// Who is using the app right now: one actor at a time. The services ask it
// for the current role before they run a use case that is reserved to some actors.
export class Session {
  private roles: Map<string, Role>;
  private current: Role;

  constructor(defaultRole: Role, otherRoles: Role[]) {
    this.roles = new Map();
    this.roles.set(defaultRole.getName(), defaultRole);
    for (const role of otherRoles) {
      this.roles.set(role.getName(), role);
    }
    this.current = defaultRole;
  }

  getRole(): Role {
    return this.current;
  }

  getRoles(): Role[] {
    return [...this.roles.values()];
  }

  addRole(role: Role): void {
    if (!this.roles.has(role.getName())) {
      this.roles.set(role.getName(), role);
    }
  }

  switchTo(roleName: string): boolean {
    const role = this.roles.get(roleName);
    if (role === undefined) {
      return false;
    }
    this.current = role;
    return true;
  }
}
