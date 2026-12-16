import type { Column } from "./Column";
import type { Task } from "./Task";

export class Board {
  private id: string;
  private name: string;
  private columns: Column[];
  private taskCounter: number;

  constructor(id: string, name: string, columns: Column[], taskCounter: number) {
    this.id = id;
    this.name = name;
    this.columns = columns;
    this.taskCounter = taskCounter;
  }

  getId(): string {
    return this.id;
  }

  getName(): string {
    return this.name;
  }

  getColumns(): Column[] {
    return [...this.columns];
  }

  getTaskCounter(): number {
    return this.taskCounter;
  }

  findColumn(columnId: string): Column | undefined {
    return this.columns.find((column) => column.getId() === columnId);
  }

  findColumnOf(task: Task): Column | undefined {
    return this.columns.find((column) => column.hasTask(task));
  }

  findTask(taskId: string): Task | undefined {
    for (const column of this.columns) {
      const found = column.getTasks().find((task) => task.getId() === taskId);
      if (found !== undefined) {
        return found;
      }
    }
    return undefined;
  }

  nextTaskId(): string {
    this.taskCounter += 1;
    return `T${this.taskCounter}`;
  }

  // Rule R5: a task has a title, and no two tasks have the same title.
  // A new task always starts in the first column (To Do).
  addTask(task: Task): string | undefined {
    const title = task.getTitle().trim();
    if (title === "") {
      return "A task needs a title";
    }
    if (this.hasTitle(title)) {
      return `A task called "${title}" already exists`;
    }
    const first = this.columns[0];
    if (first === undefined) {
      return "The board has no column";
    }
    return first.addTask(task);
  }

  removeTask(task: Task): boolean {
    const column = this.findColumnOf(task);
    return column !== undefined && column.removeTask(task);
  }

  // Rule R3: the task follows the workflow of its own kind.
  // Rules R1 and R4 are checked by the target column.
  moveTask(task: Task, targetColumnId: string): string | undefined {
    const source = this.findColumnOf(task);
    if (source === undefined) {
      return `${task.getId()} is not on the board`;
    }
    const target = this.findColumn(targetColumnId);
    if (target === undefined) {
      return "Unknown column";
    }
    if (source === target) {
      return `${task.getId()} is already in "${target.getName()}"`;
    }
    if (!task.getWorkflow().allows(source.getId(), target.getId())) {
      return `A ${task.getKindName()} cannot go from "${source.getName()}" to "${target.getName()}"`;
    }
    const refusal = target.addTask(task);
    if (refusal !== undefined) {
      return refusal;
    }
    source.removeTask(task);
    return undefined;
  }

  // Used to undo a move or a deletion: puts the task back at its old place.
  // Going back is not a new move, so the workflow is not asked, but the WIP
  // limit and the assignee rule are still checked by the column.
  restoreTask(task: Task, columnId: string, index: number): string | undefined {
    const target = this.findColumn(columnId);
    if (target === undefined) {
      return "Unknown column";
    }
    const current = this.findColumnOf(task);
    if (current === target) {
      return undefined;
    }
    const refusal = target.addTaskAt(task, index);
    if (refusal !== undefined) {
      return refusal;
    }
    if (current !== undefined) {
      current.removeTask(task);
    }
    return undefined;
  }

  // Polymorphism: each task of the mixed list answers getKindName() in its own way.
  countByKind(): Map<string, number> {
    const counts = new Map<string, number>();
    for (const column of this.columns) {
      for (const task of column.getTasks()) {
        const kind = task.getKindName();
        counts.set(kind, (counts.get(kind) ?? 0) + 1);
      }
    }
    return counts;
  }

  private hasTitle(title: string): boolean {
    const wanted = title.toLowerCase();
    return this.columns.some((column) =>
      column.getTasks().some((task) => task.getTitle().trim().toLowerCase() === wanted),
    );
  }
}
