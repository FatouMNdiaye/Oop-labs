import type { Command } from "./Command";
import type { Task } from "./Task";
import type { TeamMember } from "./TeamMember";

export class AssignTaskCommand implements Command {
  private task: Task;
  private member: TeamMember;
  private previous: TeamMember | undefined; // the old assignee, to give it back on undo

  constructor(task: Task, member: TeamMember) {
    this.task = task;
    this.member = member;
    this.previous = undefined;
  }

  execute(): string | undefined {
    this.previous = this.task.getAssignee();
    return this.task.assignTo(this.member);
  }

  undo(): string | undefined {
    if (this.previous === undefined) {
      this.task.unassign();
      return undefined;
    }
    return this.task.assignTo(this.previous);
  }

  describe(): string {
    return `Assign ${this.task.getId()} to ${this.member.getName()}`;
  }
}
