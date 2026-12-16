import { Board } from "./domain/Board";
import { Column } from "./domain/Column";
import { ColumnIds } from "./domain/ColumnIds";
import { History } from "./domain/History";
import { ProjectManagerRole } from "./domain/ProjectManagerRole";
import { TaskFactory } from "./domain/TaskFactory";
import { TeamMember } from "./domain/TeamMember";
import { TeamMemberRole } from "./domain/TeamMemberRole";
import { BoardSerializer } from "./storage/BoardSerializer";
import { InMemoryRepository } from "./storage/InMemoryRepository";
import { LocalStorageRepository } from "./storage/LocalStorageRepository";
import { FlowService } from "./services/FlowService";
import { OverviewService } from "./services/OverviewService";
import { Session } from "./services/Session";
import { TaskService } from "./services/TaskService";
import { BOARD_ID } from "./services/config";

// The only file that chooses the implementations and connects the layers.
const members = new InMemoryRepository<TeamMember>();
members.save(new TeamMember("M1", "Awa Ndiaye"));
members.save(new TeamMember("M2", "Moussa Sow"));
members.save(new TeamMember("M3", "Fatou Diop"));

interface StoredAccount {
  id: string;
  roleName: string;
  isManager: boolean;
}

function loadStoredAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem("kanban-accounts-v1");
    if (raw === null) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredAccount[]) : [];
  } catch {
    return [];
  }
}

const storedAccounts = loadStoredAccounts();
for (const account of storedAccounts) {
  if (!account.isManager && members.findById(account.id) === undefined) {
    members.save(new TeamMember(account.id, account.roleName));
  }
}

const factory = new TaskFactory();

// The board is saved in the browser: it is still there after a restart.
// To keep it in memory only, use `new InMemoryRepository<Board>()` instead.
const boards = new LocalStorageRepository<Board>("kanban-board-v2", new BoardSerializer(members, factory));

// Sample data, so the app can be used as soon as it starts.
function addSample(
  board: Board,
  kind: string,
  title: string,
  assigneeId: string | undefined,
  path: string[],
): void {
  const task = factory.create(kind, board.nextTaskId(), title);
  if (task === undefined) {
    return;
  }
  const member = assigneeId === undefined ? undefined : members.findById(assigneeId);
  if (member !== undefined) {
    task.assignTo(member);
  }
  board.addTask(task);
  for (const columnId of path) {
    board.moveTask(task, columnId);
  }
}

function createSampleBoard(): Board {
  const board = new Board(
    BOARD_ID,
    "Web shop team",
    [
      new Column(ColumnIds.TODO, "To Do", undefined, false),
      new Column(ColumnIds.DOING, "In Progress", 2, true),
      new Column(ColumnIds.REVIEW, "Review", 2, true),
      new Column(ColumnIds.DONE, "Done", undefined, true),
    ],
    0,
  );
  const { DOING, REVIEW, DONE } = ColumnIds;
  addSample(board, "Feature", "Write the user guide", "M3", [DOING, REVIEW]);
  addSample(board, "Chore", "Clean the old logs", "M3", [DOING, DONE]);
  addSample(board, "Feature", "Design the login page", "M1", [DOING]);
  addSample(board, "Bug", "Fix the cart total", "M2", [DOING]);
  addSample(board, "Feature", "Add payment with Wave", "M2", []);
  addSample(board, "Chore", "Update the dependencies", undefined, []);
  addSample(board, "Bug", "Fix the typo on the home page", undefined, []);
  return board;
}

if (boards.findById(BOARD_ID) === undefined) {
  boards.save(createSampleBoard());
}

const history = new History();

// The actors of the app: one Project Manager and the real Team Members.
export const session = new Session(
  new ProjectManagerRole(),
  members.findAll().map((member) => new TeamMemberRole(member)),
);

for (const account of storedAccounts) {
  if (account.isManager) {
    session.addRole(new ProjectManagerRole(account.roleName));
  }
}

export function registerAccountRole(id: string, fullName: string, isManager: boolean): void {
  if (isManager) {
    session.addRole(new ProjectManagerRole(fullName));
    return;
  }
  let member = members.findById(id);
  if (member === undefined) {
    member = new TeamMember(id, fullName);
    members.save(member);
  }
  session.addRole(new TeamMemberRole(member));
}

export const taskService = new TaskService(boards, members, history, factory, session);
export const flowService = new FlowService(boards, history, session);
export const overviewService = new OverviewService(boards, history);
