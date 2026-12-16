import type { Board } from "../domain/Board";
import type { History } from "../domain/History";
import type { Repository } from "../storage/Repository";
import type { ActionResult } from "./ActionResult";
import { BOARD_ID } from "./config";

// Area "History and Overview": View board, Undo action, Redo action.
export class OverviewService {
  private boards: Repository<Board>;
  private history: History;

  constructor(boards: Repository<Board>, history: History) {
    this.boards = boards;
    this.history = history;
  }

  // Use case: View board
  viewBoard(): Board | undefined {
    return this.boards.findById(BOARD_ID);
  }

  canUndo(): boolean {
    return this.history.canUndo();
  }

  canRedo(): boolean {
    return this.history.canRedo();
  }

  getUndoLabel(): string | undefined {
    return this.history.getUndoLabel();
  }

  getRedoLabel(): string | undefined {
    return this.history.getRedoLabel();
  }

  // Use case: Undo action
  undo(): ActionResult {
    const board = this.boards.findById(BOARD_ID);
    if (board === undefined) {
      return { ok: false, reason: "The board could not be found" };
    }
    const label = this.history.getUndoLabel();
    const refusal = this.history.undo();
    if (refusal !== undefined) {
      return { ok: false, reason: refusal };
    }
    this.boards.save(board);
    return { ok: true, message: `Undone: ${label}` };
  }

  // Use case: Redo action
  redo(): ActionResult {
    const board = this.boards.findById(BOARD_ID);
    if (board === undefined) {
      return { ok: false, reason: "The board could not be found" };
    }
    const label = this.history.getRedoLabel();
    const refusal = this.history.redo();
    if (refusal !== undefined) {
      return { ok: false, reason: refusal };
    }
    this.boards.save(board);
    return { ok: true, message: `Redone: ${label}` };
  }
}
