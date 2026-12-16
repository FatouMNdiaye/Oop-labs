import { ColumnIds } from "./ColumnIds";
import { Task } from "./Task";
import { Workflow } from "./Workflow";

const { TODO, DOING, REVIEW, DONE } = ColumnIds;

// A feature must always go through Review before it is Done.
const FEATURE_WORKFLOW = new Workflow([
  [TODO, DOING],
  [DOING, TODO],
  [DOING, REVIEW],
  [REVIEW, DOING],
  [REVIEW, DONE],
]);

export class FeatureTask extends Task {
  getKindName(): string {
    return "Feature";
  }

  getWorkflow(): Workflow {
    return FEATURE_WORKFLOW;
  }
}
