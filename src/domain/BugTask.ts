import { ColumnIds } from "./ColumnIds";
import { Task } from "./Task";
import { Workflow } from "./Workflow";

const { TODO, DOING, REVIEW, DONE } = ColumnIds;

// A quick bug fix can go from In Progress to Done without a review.
const BUG_WORKFLOW = new Workflow([
  [TODO, DOING],
  [DOING, TODO],
  [DOING, REVIEW],
  [DOING, DONE],
  [REVIEW, DOING],
  [REVIEW, DONE],
]);

export class BugTask extends Task {
  getKindName(): string {
    return "Bug";
  }

  getWorkflow(): Workflow {
    return BUG_WORKFLOW;
  }
}
