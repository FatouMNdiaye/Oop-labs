# Architecture

## 1. The layers

```mermaid
flowchart TB
    subgraph UI["ui/"]
        LS[loginScreen]
        RS[roleSwitcher]
        BS[boardScreen]
        TF[taskForm]
        TC[taskCard]
        CH[columnHeader]
        HB[historyBar]
    end
    subgraph SV["services/"]
        SE["Session<br/>current actor"]
        TS["TaskService<br/>Create, Delete, Assign"]
        FS["FlowService<br/>Move, Change WIP limit"]
        OS["OverviewService<br/>View, Undo, Redo"]
    end
    subgraph DOM["domain/"]
        D["Board, Column<br/>Task, FeatureTask, BugTask, ChoreTask<br/>Workflow, TaskFactory, TeamMember<br/>Command and its 5 commands<br/>History<br/>Role, ProjectManagerRole, TeamMemberRole"]
    end
    subgraph ST["storage/"]
        REPO["Repository interface<br/>InMemoryRepository<br/>LocalStorageRepository<br/>BoardSerializer"]
    end
    UI -->|calls| SV
    SV -->|asks the role of| SE
    SV -->|uses| DOM
    SV -->|uses| ST
    ST -->|rebuilds objects of| DOM
```

The app is a web app built with Vite and plain TypeScript. The arrows show **who knows whom**: each layer only uses the layers below it. The domain does not know that screens or storage exist. (The screens may *read* domain objects that a service returns, such as `column.getTasks()` or `task.getKindName()`, but they never change them.)

| Layer | Folder | Its job | It must not |
|---|---|---|---|
| **UI** | `src/ui/` | Show the board; read what the user types or clicks; call **one** service method per action; show the message or the reason of a refusal | Check a rule, or change a field of a domain object |
| **Services** | `src/services/` | One method per use case: find the objects, ask them to act (through a command and the history), save the board, and answer with an `ActionResult` | Contain a rule that belongs to one object (that rule goes in the object) |
| **Domain** | `src/domain/` | The board, its columns, its tasks, their **rules** (R1 to R8), and the undo and redo mechanism | Import anything from `ui/` or `storage/`, or use the DOM |
| **Storage** | `src/storage/` | Keep the objects and find them by id, behind the `Repository<T>` interface; write the board in `localStorage` so it survives a restart | Contain a rule of the board |

`src/app.ts` is the only file that **creates** the repositories, the factory, the history, the session (with the Project Manager and Team Member roles) and the three services, and connects them. It also puts the sample data on the board the first time and registers signed-up accounts. Every screen imports the same services from it.

The rules of the board, and where each one lives:

| # | Rule | Where |
|---|---|---|
| R1 | A column never holds more tasks than its WIP limit | `Column.addTaskAt` |
| R2 | A WIP limit is a whole number of at least 1 (or none), and never lower than the number of tasks in the column | `Column.changeWipLimit` |
| R3 | A task only moves along the workflow of its kind (a Feature must pass through Review, a Chore never does, a Bug can jump to In Progress) | `Board.moveTask`, `Workflow.allows` |
| R4 | A task needs an assignee to enter In Progress, Review or Done | `Column.addTaskAt` |
| R5 | A task has a title, and no two tasks have the same title | `Board.addTask` |
| R6 | There must be something to undo or redo; a new action erases what could be redone | `History` |
| R7 | A task cannot be assigned to the member who already has it | `Task.assignTo` |
| R8 | Only the Project Manager can assign a task, delete a task, or change a WIP limit; a Team Member is refused | `TaskService.assignTask`, `TaskService.deleteTask`, `FlowService.changeWipLimit`, with `Role.canManageBoard` |

## 2. The path of one click

A team member moves task `T5` ("Add payment with Wave", a Feature) from **To Do** to **In Progress**, which is full (2 / 2):

1. **UI.** In `src/ui/taskCard.ts`, the `change` handler of the "Move to…" menu calls `flowService.moveTask("T5", "doing")`. The screen checks **nothing** itself, and offers every column.
2. **Service.** `FlowService.moveTask` finds the board in the repository and the task with `board.findTask("T5")`. It wraps the move in a `MoveTaskCommand` and gives it to the history: `history.run(command)`.
3. **Domain.** `History.run` calls `command.execute()`, which calls `board.moveTask(task, "doing")`. The board asks the task for its workflow (`task.getWorkflow()`: the Feature answers with its own) and checks `workflow.allows("todo", "doing")`: yes (R3). Then it asks the target column: `column.addTask(task)`. The **column** applies R1 and answers that it is full.
4. **Back.** The refusal travels back through the command and the history, which records nothing. The service answers `{ ok: false, reason: "\"In Progress\" is full: its WIP limit is 2" }`. The board is not saved, because nothing changed.
5. **UI.** The screen shows the reason in red. If the move had worked, the screen would show "Done: Move T5 to In Progress", the service would have saved the board, and the board would be drawn again with the task in its new column.

**Why the layers are worth it:**

- The rules are written once, in the domain. The WIP limit is not in any screen: if a second screen is added, it is already protected.
- Changing the screens (for React, for example) rewrites `ui/` only: `domain/` and `services/` are reused unchanged.
- Saving in `localStorage` is a second class that implements `Repository<T>`, and one line in `app.ts`. The services and the domain did not change. To keep the data in memory only, `app.ts` can use `InMemoryRepository` instead.
- The undo and redo mechanism is in the domain (`History` and the commands), so a rule is checked again when an action is redone, and every use case gets undo and redo for free.
