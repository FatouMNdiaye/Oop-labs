# Sequence Diagrams

One diagram per member, each for a different use case taken from the member's own use-case diagram (see `use-cases.md`). Every message is a method that exists in the code, with its real name. The refusal of a rule is shown in each diagram.

To keep each diagram short, the repository (`boards.findById("main")` at the start and `boards.save(board)` at the end) is not drawn: it is the same two calls in every use case. The early refusals "unknown task", "unknown column" and so on are also left out. They are listed in the use-case descriptions.

A note on the arrows: the domain methods return the **reason of the refusal**, or `undefined` when it worked. In the diagrams, "no refusal" means `undefined`.

---

## 3.1 Create task

**Owner: Member 1 Fatou, area Task Management**

**Use case:** Create task (`use-cases.md`, section 1).
**Code:** `TaskService.createTask` in `src/services/TaskService.ts`, called by the submit handler of `src/ui/taskForm.ts`. The rule is in `Board.addTask` (`src/domain/Board.ts`).

```mermaid
sequenceDiagram
    actor TM as Team Member
    participant UI as screen: TaskForm
    participant S as tasks: TaskService
    participant F as factory: TaskFactory
    participant H as history: History
    participant B as board: Board
    TM->>UI: chooses "Bug", types "Fix the cart total", clicks "Create task"
    UI->>S: createTask("Bug", "Fix the cart total")
    S->>B: nextTaskId()
    B-->>S: "T8"
    S->>F: create("Bug", "T8", "Fix the cart total")
    break unknown kind of task
        F-->>S: undefined
        S-->>UI: refused, "Unknown kind of task"
        UI-->>TM: shows the reason
    end
    create participant T as task: BugTask
    F->>T: new BugTask("T8", "Fix the cart total")
    F-->>S: task
    create participant C as command: AddTaskCommand
    S->>C: new AddTaskCommand(board, task)
    S->>H: run(command)
    H->>C: execute()
    C->>B: addTask(task)
    break the title is empty or another task has it (R5)
        B-->>C: refusal, "A task called ... already exists"
        C-->>H: refusal
        H-->>S: refusal
        S-->>UI: refused, reason
        UI-->>TM: shows the reason
    end
    B-->>C: no refusal
    C-->>H: no refusal
    Note over H: puts the command on undoStack and empties redoStack
    H-->>S: no refusal
    S-->>UI: ok, "Created Bug T8: Fix the cart total"
    UI-->>TM: shows the message and the new board
```

**How to explain it:** "The team member chooses a kind and a title. The screen checks nothing: it calls `createTask` on the service. The service asks the board for a new code, then asks the **factory** to build the task. The factory looks the kind up in a `Map`, so there is no `if` on the kind (the first `break`). The service wraps the task in an `AddTaskCommand` and gives it to the **history**, which runs it. The command asks the board to add the task, and the **board** applies rule R5: a title that is empty or already used is refused (the second `break`), and the refusal travels back to the screen. Only when the board accepts does the history record the command, so that *Undo action* can remove the task." The To Do column can also refuse (R1, if someone gave it a WIP limit); it is the same path as the second `break`, and is left out to keep the diagram short.

---

## 3.2 Move task

**Owner: Member 2 Ndeye Mareme, area Flow and Limits**

**Use case:** Move task (`use-cases.md`, section 2).
**Code:** `FlowService.moveTask` in `src/services/FlowService.ts`, called by the "Move to…" menu in `src/ui/taskCard.ts`. The rules are in `Board.moveTask`, `Workflow.allows` and `Column.addTaskAt`.

```mermaid
sequenceDiagram
    actor TM as Team Member
    participant UI as screen: TaskCard
    participant S as flow: FlowService
    participant H as history: History
    participant B as board: Board
    participant T as task: FeatureTask
    participant K as target: Column
    TM->>UI: chooses "In Progress" in the "Move to…" menu of T5
    UI->>S: moveTask("T5", "doing")
    create participant C as command: MoveTaskCommand
    S->>C: new MoveTaskCommand(board, task, "doing")
    S->>H: run(command)
    H->>C: execute()
    C->>B: moveTask(task, "doing")
    B->>T: getWorkflow()
    T-->>B: its own workflow
    Note over B: asks the workflow: allows("todo", "doing")
    break the workflow forbids the move (R3)
        B-->>C: refusal, "A Feature cannot go from ... to ..."
        C-->>H: refusal
        H-->>S: refusal
        S-->>UI: refused, reason
        UI-->>TM: shows the reason
    end
    B->>K: addTask(task)
    break the target is full, or the task has no assignee (R1, R4)
        K-->>B: refusal, "... is full: its WIP limit is 2"
        B-->>C: refusal
        C-->>H: refusal
        H-->>S: refusal
        S-->>UI: refused, reason
        UI-->>TM: shows the reason
    end
    K-->>B: no refusal
    Note over B: removes the task from its old column
    B-->>C: no refusal
    C-->>H: no refusal
    Note over H: puts the command on undoStack and empties redoStack
    H-->>S: no refusal
    S-->>UI: ok, "Done: Move T5 to In Progress"
    UI-->>TM: shows the message and the new board
```

**How to explain it:** "The team member picks a column. The screen offers **every** column and checks nothing: the rules decide. The service wraps the move in a `MoveTaskCommand` and gives it to the history, which asks the command to run. The command asks the board to move the task. The board first asks the task for its workflow: `getWorkflow()` is **polymorphic**, a Feature answers with the workflow that forces a Review, a Bug with the one that can skip it. If the workflow says no, the first `break` ends the scenario (rule R3). Then the board asks the target column to take the task. The **column** refuses when it is full (R1) or when the task has no assignee and the column needs one (R4): that is the second `break`. Only when everything accepts does the board remove the task from its old column, and the history records the command." Both `break` fragments are `if … return` in `Board.moveTask`.

---

## 3.3 Undo action

**Owner: Member 3 Soummayyah , area History and Overview**

**Use case:** Undo action (`use-cases.md`, section 3).
**Code:** `OverviewService.undo` in `src/services/OverviewService.ts`, called by the "Undo" button in `src/ui/historyBar.ts`; `History.undo` and `MoveTaskCommand.undo` in `src/domain/`. The diagram shows the undo of a move.

```mermaid
sequenceDiagram
    actor TM as Team Member
    participant UI as screen: HistoryBar
    participant S as overview: OverviewService
    participant H as history: History
    participant C as command: MoveTaskCommand
    participant B as board: Board
    participant K as source: Column
    TM->>UI: clicks "Undo"
    UI->>S: undo()
    S->>H: undo()
    break undoStack is empty (R6)
        H-->>S: refusal, "Nothing to undo"
        S-->>UI: refused, "Nothing to undo"
        UI-->>TM: shows the reason
    end
    H->>C: undo()
    C->>B: restoreTask(task, "todo", 0)
    B->>K: addTaskAt(task, 0)
    K-->>B: no refusal
    Note over B: removes the task from its current column
    B-->>C: no refusal
    C-->>H: no refusal
    Note over H: moves the command from undoStack to redoStack
    H-->>S: no refusal
    S-->>UI: ok, 'Undone: Move T5 to "In Progress"'
    UI-->>TM: shows the message and the new board
```

**How to explain it:** "The team member clicks Undo. The screen calls `undo()` on the service, which asks the **history**. The history takes the last command of `undoStack`; if there is none, the `break` refuses with 'Nothing to undo' (rule R6, the early `return` in `History.undo`). Otherwise the history calls `undo()` on the command **without knowing which kind of command it is**: here it is a `MoveTaskCommand`, but it could be an `AddTaskCommand` or a `ChangeWipLimitCommand`, and the history's code would be the same. That is the polymorphic call of this diagram. The move command remembers where the task was (`sourceColumnId` and `sourceIndex`), so it asks the board to put the task back at its old place. The history then moves the command to `redoStack`, so *Redo action* can do it again." Going back is not a new move, so `restoreTask` does not ask the workflow (the reverse of Review → Done is not an allowed move), but the column still checks its WIP limit and its assignee rule.

---

**Fragments used across the three diagrams:** `break` (3.1, 3.2, 3.3). Each one matches an `if … return` in the code. The rule refusals are shown in 3.1 (R5), 3.2 (R1, R3, R4) and 3.3 (R6).
