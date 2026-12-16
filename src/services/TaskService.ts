import { AddTaskCommand } from "../domain/AddTaskCommand";
import { AssignTaskCommand } from "../domain/AssignTaskCommand";
import type { Board } from "../domain/Board";
import { DeleteTaskCommand } from "../domain/DeleteTaskCommand";
import type { History } from "../domain/History";
import type { TaskFactory } from "../domain/TaskFactory";
import type { TeamMember } from "../domain/TeamMember";
import type { Repository } from "../storage/Repository";
import type { ActionResult } from "./ActionResult";
import { BOARD_ID } from "./config";
import type { Session } from "./Session";

// Area "Task Management": Create task, Delete task, Assign task.
export class TaskService {
  private boards: Repository<Board>;
  private members: Repository<TeamMember>;
  private history: History;
  private factory: TaskFactory;
  private session: Session;

  constructor(
    boards: Repository<Board>,
    members: Repository<TeamMember>,
    history: History,
    factory: TaskFactory,
    session: Session,
  ) {
    this.boards = boards;
    this.members = members;
    this.history = history;
    this.factory = factory;
    this.session = session;
  }

  getKinds(): string[] {
    return this.factory.getKinds();
  }

  getMembers(): TeamMember[] {
    return this.members.findAll();
  }

  // Use case: Create task
  createTask(kind: string, title: string): ActionResult {
    const board = this.boards.findById(BOARD_ID);
    if (board === undefined) {
      return { ok: false, reason: "The board could not be found" };
    }
    const task = this.factory.create(kind, board.nextTaskId(), title.trim());
    if (task === undefined) {
      return { ok: false, reason: `Unknown kind of task: ${kind}` };
    }
    const refusal = this.history.run(new AddTaskCommand(board, task));
    if (refusal !== undefined) {
      return { ok: false, reason: refusal };
    }
    this.boards.save(board);
    return { ok: true, message: `Created ${task.describe()}` };
  }

  // Use case: Delete task
  deleteTask(taskId: string): ActionResult {
    // Rule R8: only a role that can manage the board may delete a task.
    const role = this.session.getRole();
    if (!role.canManageBoard()) {
      return { ok: false, reason: `Only the Project Manager can delete tasks (you are acting as ${role.getName()})` };
    }
    const board = this.boards.findById(BOARD_ID);
    if (board === undefined) {
      return { ok: false, reason: "The board could not be found" };
    }
    const task = board.findTask(taskId);
    if (task === undefined) {
      return { ok: false, reason: `Unknown task: ${taskId}` };
    }
    const refusal = this.history.run(new DeleteTaskCommand(board, task));
    if (refusal !== undefined) {
      return { ok: false, reason: refusal };
    }
    this.boards.save(board);
    return { ok: true, message: `Deleted ${task.describe()}` };
  }

  // Use case: Assign task
  assignTask(taskId: string, memberId: string): ActionResult {
    // Rule R8: only a role that can manage the board may assign a task.
    const role = this.session.getRole();
    if (!role.canManageBoard()) {
      return { ok: false, reason: `Only the Project Manager can assign tasks (you are acting as ${role.getName()})` };
    }
    const board = this.boards.findById(BOARD_ID);
    if (board === undefined) {
      return { ok: false, reason: "The board could not be found" };
    }
    const task = board.findTask(taskId);
    if (task === undefined) {
      return { ok: false, reason: `Unknown task: ${taskId}` };
    }
    const member = this.members.findById(memberId);
    if (member === undefined) {
      return { ok: false, reason: `Unknown team member: ${memberId}` };
    }
    const refusal = this.history.run(new AssignTaskCommand(task, member));
    if (refusal !== undefined) {
      return { ok: false, reason: refusal };
    }
    this.boards.save(board);
    return { ok: true, message: `${task.getId()} is now assigned to ${member.getName()}` };
  }
}
