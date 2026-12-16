// A scenario on the domain and the services only, without the screens.
// Run it with: npx tsx src/demo.ts
import { Board } from "./domain/Board";
import { Column } from "./domain/Column";
import { ColumnIds } from "./domain/ColumnIds";
import { History } from "./domain/History";
import { TaskFactory } from "./domain/TaskFactory";
import { ProjectManagerRole } from "./domain/ProjectManagerRole";
import { TeamMember } from "./domain/TeamMember";
import { TeamMemberRole } from "./domain/TeamMemberRole";
import { Session } from "./services/Session";
import { InMemoryRepository } from "./storage/InMemoryRepository";
import { FlowService } from "./services/FlowService";
import { OverviewService } from "./services/OverviewService";
import { TaskService } from "./services/TaskService";
import type { ActionResult } from "./services/ActionResult";
import { BOARD_ID } from "./services/config";

const members = new InMemoryRepository<TeamMember>();
members.save(new TeamMember("M1", "Awa Ndiaye"));
const boards = new InMemoryRepository<Board>();
boards.save(
  new Board(
    BOARD_ID,
    "Demo",
    [
      new Column(ColumnIds.TODO, "To Do", 4, false),
      new Column(ColumnIds.DOING, "In Progress", 1, true),
      new Column(ColumnIds.REVIEW, "Review", 2, true),
      new Column(ColumnIds.DONE, "Done", undefined, true),
    ],
    0,
  ),
);
const history = new History();
const session = new Session(new ProjectManagerRole(), [new TeamMemberRole()]);
const tasks = new TaskService(boards, members, history, new TaskFactory(), session);
const flow = new FlowService(boards, history, session);
const overview = new OverviewService(boards, history);

function show(label: string, result: ActionResult): void {
  console.log(`${label}: ${result.ok ? "OK      " : "REFUSED "}${result.ok ? result.message : result.reason}`);
}

show("create feature   ", tasks.createTask("Feature", "Login page"));
show("create bug       ", tasks.createTask("Bug", "Cart total"));
show("same title       ", tasks.createTask("Bug", "cart total"));
show("empty title      ", tasks.createTask("Bug", "   "));
show("move T1 to doing ", flow.moveTask("T1", ColumnIds.DOING));
show("assign T1        ", tasks.assignTask("T1", "M1"));
show("assign T1 again  ", tasks.assignTask("T1", "M1"));
show("feature to doing ", flow.moveTask("T1", ColumnIds.DOING));
show("feature to done  ", flow.moveTask("T1", ColumnIds.DONE));
show("assign T2        ", tasks.assignTask("T2", "M1"));
show("bug to doing (R1)", flow.moveTask("T2", ColumnIds.DOING));
show("limit 0          ", flow.changeWipLimit(ColumnIds.DOING, 0));
show("limit 1 (kept)   ", flow.changeWipLimit(ColumnIds.DOING, 1));
show("feature to review", flow.moveTask("T1", ColumnIds.REVIEW));
show("feature to done  ", flow.moveTask("T1", ColumnIds.DONE));
show("undo             ", overview.undo());
show("undo             ", overview.undo());
show("redo             ", overview.redo());
show("new action       ", tasks.createTask("Chore", "Clean logs"));
show("redo (cleared)   ", overview.redo());
session.switchTo("Team Member");
show("member assigns   ", tasks.assignTask("T2", "M1"));
show("member deletes   ", tasks.deleteTask("T2"));
show("member limit     ", flow.changeWipLimit(ColumnIds.TODO, 3));
session.switchTo("Project Manager");
show("manager deletes  ", tasks.deleteTask("T2"));
show("undo delete      ", overview.undo());

const board = overview.viewBoard();
if (board !== undefined) {
  for (const column of board.getColumns()) {
    console.log(`${column.getName()}: ${column.getTasks().map((t) => t.describe()).join(" | ")}`);
  }
  console.log(board.countByKind());
}
