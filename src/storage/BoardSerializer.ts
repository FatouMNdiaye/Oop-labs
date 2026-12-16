import { Board } from "../domain/Board";
import { Column } from "../domain/Column";
import type { TaskFactory } from "../domain/TaskFactory";
import type { TeamMember } from "../domain/TeamMember";
import type { Repository } from "./Repository";
import type { Serializer } from "./Serializer";

interface TaskData {
  id: string;
  title: string;
  kind: string;
  assigneeId: string | null;
}

interface ColumnData {
  id: string;
  name: string;
  wipLimit: number | null;
  assigneeRequired: boolean;
  tasks: TaskData[];
}

interface BoardData {
  id: string;
  name: string;
  taskCounter: number;
  columns: ColumnData[];
}

export class BoardSerializer implements Serializer<Board> {
  private members: Repository<TeamMember>;
  private factory: TaskFactory;

  constructor(members: Repository<TeamMember>, factory: TaskFactory) {
    this.members = members;
    this.factory = factory;
  }

  toData(board: Board): BoardData {
    return {
      id: board.getId(),
      name: board.getName(),
      taskCounter: board.getTaskCounter(),
      columns: board.getColumns().map((column) => ({
        id: column.getId(),
        name: column.getName(),
        wipLimit: column.getWipLimit() ?? null,
        assigneeRequired: column.isAssigneeRequired(),
        tasks: column.getTasks().map((task) => ({
          id: task.getId(),
          title: task.getTitle(),
          kind: task.getKindName(),
          assigneeId: task.getAssignee()?.getId() ?? null,
        })),
      })),
    };
  }

  // Throws when the data is damaged: the repository then starts empty.
  fromData(data: unknown): Board {
    const boardData = data as BoardData;
    const columns: Column[] = [];
    for (const columnData of boardData.columns) {
      const limit = columnData.wipLimit === null ? undefined : columnData.wipLimit;
      const column = new Column(columnData.id, columnData.name, limit, columnData.assigneeRequired);
      for (const taskData of columnData.tasks) {
        const task = this.factory.create(taskData.kind, taskData.id, taskData.title);
        if (task === undefined) {
          throw new Error(`Unknown kind of task: ${taskData.kind}`);
        }
        if (taskData.assigneeId !== null) {
          const member = this.members.findById(taskData.assigneeId);
          if (member !== undefined) {
            task.assignTo(member);
          }
        }
        const refusal = column.addTask(task);
        if (refusal !== undefined) {
          throw new Error(refusal);
        }
      }
      columns.push(column);
    }
    return new Board(boardData.id, boardData.name, columns, boardData.taskCounter);
  }
}
