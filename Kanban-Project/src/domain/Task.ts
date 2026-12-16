import type { TeamMember } from "./TeamMember";
import type { Workflow } from "./Workflow";

export abstract class Task {
  private id: string;
  private title: string;
  private assignee: TeamMember | undefined;

  constructor(id: string, title: string) {
    this.id = id;
    this.title = title;
    this.assignee = undefined;
  }

  getId(): string {
    return this.id;
  }

  getTitle(): string {
    return this.title;
  }

  getAssignee(): TeamMember | undefined {
    return this.assignee;
  }

  isAssigned(): boolean {
    return this.assignee !== undefined;
  }

  // Rule R7: giving a task to the member who already has it is refused.
  // Returns the reason of the refusal, or undefined when it worked.
  assignTo(member: TeamMember): string | undefined {
    if (this.assignee === member) {
      return `${member.getName()} already has ${this.id}`;
    }
    this.assignee = member;
    return undefined;
  }

  unassign(): void {
    this.assignee = undefined;
  }

  describe(): string {
    return `${this.getKindName()} ${this.id}: ${this.title}`;
  }

  // Each kind of task answers these for itself.
  abstract getKindName(): string;
  abstract getWorkflow(): Workflow;
}
