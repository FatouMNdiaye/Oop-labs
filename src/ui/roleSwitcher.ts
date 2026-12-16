// Chooses the actor who uses the app: Project Manager or a real Team Member.
import { session } from "../app";
import { el } from "./dom";
import { notifyBoardChange, onBoardChange } from "./events";
import { showResult } from "./messages";

const switcher = document.querySelector<HTMLElement>("#role-switcher")!;
const actorSummary = document.querySelector<HTMLElement>("#actor-summary")!;

function render(): void {
  switcher.replaceChildren();
  const current = session.getRole();

  for (const role of session.getRoles()) {
    const active = role === current;
    const button = el("button", active ? "seg active" : "seg", role.getName());
    button.type = "button";
    button.setAttribute("aria-pressed", String(active));
    button.addEventListener("click", () => {
      if (!active) {
        session.switchTo(role.getName());
        const label = role.canManageBoard() ? role.getName() : `${role.getName()} (Team Member)`;
        showResult({ ok: true, message: `Signed in as ${label}` });
        notifyBoardChange();
      }
    });
    switcher.append(button);
  }

  const label = current.canManageBoard() ? current.getName() : `${current.getName()} (Team Member)`;
  const hint = current.canManageBoard()
    ? "Can create, assign, move, delete tasks, change WIP limits, and undo/redo."
    : "Can create tasks, move tasks, view board, and undo/redo. Assigning tasks, deleting tasks, and changing WIP limits are Project Manager only.";

  actorSummary.replaceChildren(
    el("strong", undefined, `${label}: `),
    document.createTextNode(hint),
  );
}

onBoardChange(render);
