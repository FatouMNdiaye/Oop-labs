import { Role } from "./Role";
import type { TeamMember } from "./TeamMember";

export class TeamMemberRole extends Role {
  private member: TeamMember | undefined;

  constructor(member?: TeamMember) {
    super(member === undefined ? "Team Member" : member.getName());
    this.member = member;
  }

  getMember(): TeamMember | undefined {
    return this.member;
  }

  canManageBoard(): boolean {
    return false;
  }
}
