import type { Board } from "../domain/Board";
import { ChangeWipLimitCommand } from "../domain/ChangeWipLimitCommand";
import type { History } from "../domain/History";
import { MoveTaskCommand } from "../domain/MoveTaskCommand";
import type { Repository } from "../storage/Repository";
import type { ActionResult } from "./ActionResult";
import { BOARD_ID } from "./config";
import type { Session } from "./Session";

// Area "Flow and Limits": Move task, Change WIP limit.
export class FlowService {
  private boards: Repository<Board>;
  private history: History;
  private session: Session;

  constructor(boards: Repository<Board>, history: History, session: Session) {
    this.boards = boards;
    this.history = history;
    this.session = session;
  }

  // Use case: Move task
  moveTask(taskId: string, columnId: string): ActionResult {
    const board = this.boards.findById(BOARD_ID);
    if (board === undefined) {
      return { ok: false, reason: "The board could not be found" };
    }
    const task = board.findTask(taskId);
    if (task === undefined) {
      return { ok: false, reason: `Unknown task: ${taskId}` };
    }
    const command = new MoveTaskCommand(board, task, columnId);
    const refusal = this.history.run(command);
    if (refusal !== undefined) {
      return { ok: false, reason: refusal };
    }
    this.boards.save(board);
    return { ok: true, message: `Done: ${command.describe()}` };
  }

  // Use case: Change WIP limit (limit = undefined means "no limit")
  changeWipLimit(columnId: string, limit: number | undefined): ActionResult {
    // Rule R8: only a role that can manage the board may change a WIP limit.
    const role = this.session.getRole();
    if (!role.canManageBoard()) {
      return { ok: false, reason: `Only the Project Manager can change a WIP limit (you are acting as ${role.getName()})` };
    }
    const board = this.boards.findById(BOARD_ID);
    if (board === undefined) {
      return { ok: false, reason: "The board could not be found" };
    }
    const column = board.findColumn(columnId);
    if (column === undefined) {
      return { ok: false, reason: `Unknown column: ${columnId}` };
    }
    const command = new ChangeWipLimitCommand(column, limit);
    const refusal = this.history.run(command);
    if (refusal !== undefined) {
      return { ok: false, reason: refusal };
    }
    this.boards.save(board);
    return { ok: true, message: `Done: ${command.describe()}` };
  }
}
