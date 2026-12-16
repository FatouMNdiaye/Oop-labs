import type { Board } from "./Board";
import type { Command } from "./Command";
import type { Task } from "./Task";

export class DeleteTaskCommand implements Command {
  private board: Board;
  private task: Task;
  private columnId: string; // where the task was, to put it back on undo
  private index: number;

  constructor(board: Board, task: Task) {
    this.board = board;
    this.task = task;
    this.columnId = "";
    this.index = 0;
  }

  execute(): string | undefined {
    const column = this.board.findColumnOf(this.task);
    if (column === undefined) {
      return `${this.task.getId()} is not on the board`;
    }
    this.columnId = column.getId();
    this.index = column.indexOf(this.task);
    this.board.removeTask(this.task);
    return undefined;
  }

  undo(): string | undefined {
    return this.board.restoreTask(this.task, this.columnId, this.index);
  }

  describe(): string {
    return `Delete ${this.task.describe()}`;
  }
}
