import type { Board } from "./Board";
import type { Command } from "./Command";
import type { Task } from "./Task";

export class AddTaskCommand implements Command {
  private board: Board;
  private task: Task;

  constructor(board: Board, task: Task) {
    this.board = board;
    this.task = task;
  }

  execute(): string | undefined {
    return this.board.addTask(this.task);
  }

  undo(): string | undefined {
    return this.board.removeTask(this.task) ? undefined : `${this.task.getId()} is no longer on the board`;
  }

  describe(): string {
    return `Create ${this.task.describe()}`;
  }
}
