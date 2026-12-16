import type { Task } from "./Task";
import { FeatureTask } from "./FeatureTask";
import { BugTask } from "./BugTask";
import { ChoreTask } from "./ChoreTask";

type TaskMaker = (id: string, title: string) => Task;

// Builds a task from the name of its kind. A new kind of task is one new class
// and one new line in the constructor below: no `if` anywhere else.
export class TaskFactory {
  private makers: Map<string, TaskMaker>;

  constructor() {
    this.makers = new Map();
    this.makers.set("Feature", (id, title) => new FeatureTask(id, title));
    this.makers.set("Bug", (id, title) => new BugTask(id, title));
    this.makers.set("Chore", (id, title) => new ChoreTask(id, title));
  }

  getKinds(): string[] {
    return [...this.makers.keys()];
  }

  create(kind: string, id: string, title: string): Task | undefined {
    const maker = this.makers.get(kind);
    return maker === undefined ? undefined : maker(id, title);
  }
}
