// Use cases: Assign task (PM), Move task, Delete task (PM).
import { flowService, session, taskService } from "../app";
import type { Column } from "../domain/Column";
import type { Task } from "../domain/Task";
import { el } from "./dom";
import { notifyBoardChange } from "./events";
import { showResult } from "./messages";

function initials(name: string): string {
  return name
    .split(" ")
    .map((word) => word.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function labelled(text: string, control: HTMLElement): HTMLElement {
  const label = el("label", "field");
  label.append(el("span", undefined, text), control);
  return label;
}

export function createTaskCard(task: Task, columns: Column[]): HTMLElement {
  const role = session.getRole();
  const canManage = role.canManageBoard();
  const currentMember = role.getMember();
  const assignee = task.getAssignee();
  const isMine = currentMember !== undefined && assignee === currentMember;

  const card = el("article", isMine ? "card mine" : "card");

  const head = el("div", "card-head");
  const headLeft = el("div", "card-head-left");
  headLeft.append(el("span", "badge", task.getKindName()));
  if (isMine) {
    headLeft.append(el("span", "you-badge", "Assigned to you"));
  }
  head.append(headLeft, el("span", "card-id", task.getId()));
  card.append(head, el("p", "card-title", task.getTitle()));

  const who = el("div", "assignee");
  who.append(
    el("span", assignee === undefined ? "avatar empty" : "avatar", assignee === undefined ? "?" : initials(assignee.getName())),
    el("span", "assignee-name", assignee === undefined ? "Unassigned" : assignee.getName()),
  );
  card.append(who);

  const actions = el("div", "card-actions");

  // Assign task: Project Manager only (R8)
  if (canManage) {
    const assignSelect = el("select");
    assignSelect.setAttribute("aria-label", `Assignee of ${task.getId()}`);
    assignSelect.append(new Option("Choose…", ""));
    for (const member of taskService.getMembers()) {
      assignSelect.append(new Option(member.getName(), member.getId()));
    }
    assignSelect.value = assignee?.getId() ?? "";
    assignSelect.addEventListener("change", () => {
      if (assignSelect.value !== "") {
        showResult(taskService.assignTask(task.getId(), assignSelect.value));
      }
      notifyBoardChange();
    });
    actions.append(labelled("Assign to", assignSelect));
  }

  // Move task: available to all actors; the domain rules decide what is allowed.
  const moveSelect = el("select");
  moveSelect.setAttribute("aria-label", `Move ${task.getId()}`);
  moveSelect.append(new Option("Choose…", ""));
  for (const column of columns) {
    if (!column.hasTask(task)) {
      moveSelect.append(new Option(column.getName(), column.getId()));
    }
  }
  moveSelect.addEventListener("change", () => {
    if (moveSelect.value !== "") {
      showResult(flowService.moveTask(task.getId(), moveSelect.value));
    }
    notifyBoardChange();
  });
  actions.append(labelled("Move to", moveSelect));

  // Delete task: Project Manager only (R8)
  if (canManage) {
    const deleteButton = el("button", "small danger", "Delete");
    deleteButton.type = "button";
    deleteButton.addEventListener("click", () => {
      showResult(taskService.deleteTask(task.getId()));
      notifyBoardChange();
    });
    actions.append(deleteButton);
  }

  card.append(actions);
  return card;
}
