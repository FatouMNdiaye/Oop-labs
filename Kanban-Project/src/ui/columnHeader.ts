// Use case: Change WIP limit (Project Manager only).
import { flowService, session } from "../app";
import type { Column } from "../domain/Column";
import { el } from "./dom";
import { notifyBoardChange } from "./events";
import { showResult } from "./messages";

export function createColumnHeader(column: Column): HTMLElement {
  const header = el("header", "column-header");
  const limit = column.getWipLimit();
  const count = limit === undefined ? `${column.countTasks()}` : `${column.countTasks()} / ${limit}`;

  const title = el("div", "column-title");
  title.append(el("h2", undefined, column.getName()), el("span", column.isFull() ? "count full" : "count", count));
  header.append(title);

  // The meter shows how close the column is to its WIP limit.
  if (limit !== undefined) {
    const meter = el("div", column.isFull() ? "meter full" : "meter");
    const fill = el("span");
    fill.style.width = `${Math.min(100, (column.countTasks() / limit) * 100)}%`;
    meter.append(fill);
    header.append(meter);
  }

  if (session.getRole().canManageBoard()) {
    const limitInput = el("input", "limit-input");
    limitInput.type = "text";
    limitInput.inputMode = "numeric";
    limitInput.placeholder = "none";
    limitInput.value = limit === undefined ? "" : String(limit);
    limitInput.setAttribute("aria-label", `WIP limit of ${column.getName()}`);

    const limitButton = el("button", "small", "Set limit");
    limitButton.type = "button";
    limitButton.addEventListener("click", () => {
      const text = limitInput.value.trim();
      const newLimit = text === "" ? undefined : Number(text);
      showResult(flowService.changeWipLimit(column.getId(), newLimit));
      notifyBoardChange();
    });

    const limitRow = el("div", "limit-row");
    limitRow.append(el("span", "limit-label", "WIP limit"), limitInput, limitButton);
    header.append(limitRow);
  } else {
    const limitText = limit === undefined ? "No WIP limit" : `WIP limit: ${limit}`;
    header.append(el("p", "limit-readonly", limitText));
  }

  return header;
}
