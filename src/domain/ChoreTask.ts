import { ColumnIds } from "./ColumnIds";
import { Task } from "./Task";
import { Workflow } from "./Workflow";

const { TODO, DOING, DONE } = ColumnIds;

// A chore (maintenance work) never needs a review: it skips that column.
const CHORE_WORKFLOW = new Workflow([
  [TODO, DOING],
  [DOING, TODO],
  [DOING, DONE],
]);

export class ChoreTask extends Task {
  getKindName(): string {
    return "Chore";
  }

  getWorkflow(): Workflow {
    return CHORE_WORKFLOW;
  }
}
