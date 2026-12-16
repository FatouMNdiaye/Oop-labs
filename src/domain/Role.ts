import type { TeamMember } from "./TeamMember";

// An actor of the app. Each kind of role answers for itself what it may do.
export abstract class Role {
  private name: string;

  constructor(name: string) {
    this.name = name;
  }

  getName(): string {
    return this.name;
  }

  // TeamMemberRole overrides this to return the signed-in team member.
  getMember(): TeamMember | undefined {
    return undefined;
  }

  // Rule R8: only some roles may assign tasks, delete tasks, and change WIP limits.
  abstract canManageBoard(): boolean;
}
