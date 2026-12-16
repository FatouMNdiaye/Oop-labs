import type { Command } from "./Command";

// The undo and redo stacks of the board.
export class History {
  private undoStack: Command[];
  private redoStack: Command[];

  constructor() {
    this.undoStack = [];
    this.redoStack = [];
  }

  // Runs a new action. If the command is refused, nothing is recorded.
  // Rule R6: a new action erases the actions that could be redone.
  run(command: Command): string | undefined {
    const refusal = command.execute();
    if (refusal !== undefined) {
      return refusal;
    }
    this.undoStack.push(command);
    this.redoStack = [];
    return undefined;
  }

  // Rule R6: there must be something to undo.
  undo(): string | undefined {
    const command = this.undoStack.pop();
    if (command === undefined) {
      return "Nothing to undo";
    }
    const refusal = command.undo();
    if (refusal !== undefined) {
      this.undoStack.push(command);
      return refusal;
    }
    this.redoStack.push(command);
    return undefined;
  }

  // Rule R6: there must be something to redo.
  redo(): string | undefined {
    const command = this.redoStack.pop();
    if (command === undefined) {
      return "Nothing to redo";
    }
    const refusal = command.execute();
    if (refusal !== undefined) {
      this.redoStack.push(command);
      return refusal;
    }
    this.undoStack.push(command);
    return undefined;
  }

  canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  getUndoLabel(): string | undefined {
    return this.undoStack.at(-1)?.describe();
  }

  getRedoLabel(): string | undefined {
    return this.redoStack.at(-1)?.describe();
  }
}
