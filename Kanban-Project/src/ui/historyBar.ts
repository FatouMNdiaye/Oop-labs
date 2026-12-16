// Use cases: Undo action, Redo action.
import { overviewService } from "../app";
import { el } from "./dom";
import { notifyBoardChange, onBoardChange } from "./events";
import { showResult } from "./messages";

const bar = document.querySelector<HTMLElement>("#history-bar")!;

const undoButton = el("button", "seg", "↶ Undo");
undoButton.type = "button";
undoButton.addEventListener("click", () => {
  showResult(overviewService.undo());
  notifyBoardChange();
});

const redoButton = el("button", "seg", "Redo ↷");
redoButton.type = "button";
redoButton.addEventListener("click", () => {
  showResult(overviewService.redo());
  notifyBoardChange();
});

bar.append(undoButton, redoButton);

// The buttons are greyed out when there is nothing to do. This is only a help:
// the History class refuses an empty undo or redo on its own (rule R6).
function updateButtons(): void {
  undoButton.disabled = !overviewService.canUndo();
  redoButton.disabled = !overviewService.canRedo();
  undoButton.title = overviewService.getUndoLabel() ?? "Nothing to undo";
  redoButton.title = overviewService.getRedoLabel() ?? "Nothing to redo";
}

onBoardChange(updateButtons);
