// Use case: Create task.
import { taskService } from "../app";
import { notifyBoardChange } from "./events";
import { showResult } from "./messages";

const form = document.querySelector<HTMLFormElement>("#task-form")!;
const kindSelect = document.querySelector<HTMLSelectElement>("#task-kind")!;
const titleInput = document.querySelector<HTMLInputElement>("#task-title")!;

for (const kind of taskService.getKinds()) {
  kindSelect.append(new Option(kind, kind));
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const result = taskService.createTask(kindSelect.value, titleInput.value);
  showResult(result);
  if (result.ok) {
    titleInput.value = "";
  }
  notifyBoardChange();
});
