import type { Task } from "./Task";

export class Column {
  private id: string;
  private name: string;
  private wipLimit: number | undefined; // undefined = no limit
  private assigneeRequired: boolean;
  private tasks: Task[];

  constructor(id: string, name: string, wipLimit: number | undefined, assigneeRequired: boolean) {
    this.id = id;
    this.name = name;
    this.wipLimit = wipLimit;
    this.assigneeRequired = assigneeRequired;
    this.tasks = [];
  }

  getId(): string {
    return this.id;
  }

  getName(): string {
    return this.name;
  }

  getWipLimit(): number | undefined {
    return this.wipLimit;
  }

  isAssigneeRequired(): boolean {
    return this.assigneeRequired;
  }

  getTasks(): Task[] {
    return [...this.tasks];
  }

  countTasks(): number {
    return this.tasks.length;
  }

  indexOf(task: Task): number {
    return this.tasks.indexOf(task);
  }

  hasTask(task: Task): boolean {
    return this.tasks.includes(task);
  }

  isFull(): boolean {
    return this.wipLimit !== undefined && this.tasks.length >= this.wipLimit;
  }

  // Rules R1 (WIP limit) and R4 (an assignee is needed in some columns).
  // Returns the reason of the refusal, or undefined when the task was added.
  addTaskAt(task: Task, index: number): string | undefined {
    if (this.isFull()) {
      return `"${this.name}" is full: its WIP limit is ${this.wipLimit}`;
    }
    if (this.assigneeRequired && !task.isAssigned()) {
      return `${task.getId()} needs an assignee before it can enter "${this.name}"`;
    }
    this.tasks.splice(index, 0, task);
    return undefined;
  }

  addTask(task: Task): string | undefined {
    return this.addTaskAt(task, this.tasks.length);
  }

  removeTask(task: Task): boolean {
    const index = this.tasks.indexOf(task);
    if (index === -1) {
      return false;
    }
    this.tasks.splice(index, 1);
    return true;
  }

  // Rule R2: the limit is a whole number >= 1 (or undefined) and never below
  // the number of tasks already in the column.
  changeWipLimit(newLimit: number | undefined): string | undefined {
    if (newLimit !== undefined) {
      if (!Number.isInteger(newLimit) || newLimit < 1) {
        return "A WIP limit is a whole number of at least 1 (leave it empty for no limit)";
      }
      if (newLimit < this.tasks.length) {
        return `"${this.name}" already holds ${this.tasks.length} tasks: the limit cannot be lower than that`;
      }
    }
    this.wipLimit = newLimit;
    return undefined;
  }
}
