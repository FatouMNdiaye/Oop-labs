import type { Column } from "./Column";
import type { Command } from "./Command";

export class ChangeWipLimitCommand implements Command {
  private column: Column;
  private newLimit: number | undefined;
  private previousLimit: number | undefined; // the old limit, to restore on undo

  constructor(column: Column, newLimit: number | undefined) {
    this.column = column;
    this.newLimit = newLimit;
    this.previousLimit = undefined;
  }

  execute(): string | undefined {
    this.previousLimit = this.column.getWipLimit();
    return this.column.changeWipLimit(this.newLimit);
  }

  undo(): string | undefined {
    return this.column.changeWipLimit(this.previousLimit);
  }

  describe(): string {
    const limit = this.newLimit === undefined ? "no limit" : String(this.newLimit);
    return `Set the WIP limit of "${this.column.getName()}" to ${limit}`;
  }
}
