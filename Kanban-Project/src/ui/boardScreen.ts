// Use case: View board.
import { overviewService, session } from "../app";
import { createColumnHeader } from "./columnHeader";
import { el } from "./dom";
import { onBoardChange } from "./events";
import { createTaskCard } from "./taskCard";

const boardElement = document.querySelector<HTMLElement>("#board")!;
const summaryElement = document.querySelector<HTMLElement>("#summary")!;
const nameElement = document.querySelector<HTMLParagraphElement>("#board-name")!;

let onlyMine = false;

function renderBoard(): void {
  boardElement.replaceChildren();
  const board = overviewService.viewBoard();
  if (board === undefined) {
    boardElement.textContent = "The board could not be loaded.";
    return;
  }
  nameElement.textContent = board.getName();

  const currentMember = session.getRole().getMember();
  if (currentMember === undefined) {
    onlyMine = false;
  }

  const columns = board.getColumns();
  for (const column of columns) {
    const section = el("section", `column col-${column.getId()}${column.isFull() ? " full" : ""}`);
    section.append(createColumnHeader(column));
    const tasks = column.getTasks().filter((task) => !onlyMine || task.getAssignee() === currentMember);
    if (tasks.length === 0) {
      section.append(el("p", "empty-column", onlyMine ? "None assigned to you" : "No tasks"));
    } else {
      for (const task of tasks) {
        section.append(createTaskCard(task, columns));
      }
    }
    boardElement.append(section);
  }

  summaryElement.replaceChildren();
  for (const [kind, count] of board.countByKind()) {
    summaryElement.append(
      el("span", "chip", `${count} ${kind.toLowerCase()}${count > 1 ? "s" : ""}`),
    );
  }
  if (summaryElement.childElementCount === 0) {
    summaryElement.append(el("span", "chip", "The board is empty"));
  }

  if (currentMember !== undefined) {
    const filterBtn = el("button", onlyMine ? "chip-btn active" : "chip-btn", onlyMine ? "Showing: My tasks" : "Filter: My tasks");
    filterBtn.type = "button";
    filterBtn.addEventListener("click", () => {
      onlyMine = !onlyMine;
      renderBoard();
    });
    summaryElement.append(filterBtn);
  }
}

onBoardChange(renderBoard);
