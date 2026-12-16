import type { Board } from "./Board";
import type { Command } from "./Command";
import type { Task } from "./Task";

export class MoveTaskCommand implements Command {
  private board: Board;
  private task: Task;
  private targetColumnId: string;
  private sourceColumnId: string; // where the task was, to put it back on undo
  private sourceIndex: number;

  constructor(board: Board, task: Task, targetColumnId: string) {
    this.board = board;
    this.task = task;
    this.targetColumnId = targetColumnId;
    this.sourceColumnId = "";
    this.sourceIndex = 0;
  }

  execute(): string | undefined {
    const source = this.board.findColumnOf(this.task);
    if (source === undefined) {
      return `${this.task.getId()} is not on the board`;
    }
    this.sourceColumnId = source.getId();
    this.sourceIndex = source.indexOf(this.task);
    return this.board.moveTask(this.task, this.targetColumnId);
  }

  undo(): string | undefined {
    return this.board.restoreTask(this.task, this.sourceColumnId, this.sourceIndex);
  }

  describe(): string {
    const target = this.board.findColumn(this.targetColumnId);
    const name = target === undefined ? this.targetColumnId : target.getName();
    return `Move ${this.task.getId()} to "${name}"`;
  }
}
