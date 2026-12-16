import type { ActionResult } from "../services/ActionResult";

const messageBox = document.querySelector<HTMLParagraphElement>("#message")!;

// Shows what a service answered: the success message, or the reason of the refusal.
export function showResult(result: ActionResult): void {
  if (result.ok) {
    messageBox.textContent = result.message;
    messageBox.className = "message ok";
  } else {
    messageBox.textContent = result.reason;
    messageBox.className = "message refused";
  }
}
