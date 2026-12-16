# Use Cases

The Kanban board is split into **three areas, one per member**. Each member draws the use-case diagram of their area. Together, the three diagrams cover every use case of the app, and no use case appears in two diagrams.

There are **2 actors**. The **Project Manager** manages the board: assigns tasks, deletes tasks, and sets WIP limits. The **Team Member** does the daily work. In the app, each person signs in and acts as their role, and the permissions are real: a Team Member who tries *Assign task*, *Delete task* or *Change WIP limit* is refused with a message (rule R8, in `TaskService.assignTask`, `TaskService.deleteTask` and `FlowService.changeWipLimit`).

| Use case | Project Manager | Team Member |
|---|---|---|
| Create task, Move task | yes | yes |
| View board, Undo action, Redo action | yes | yes |
| Assign task, Delete task, Change WIP limit | **yes** | **refused (R8)** |

| Member | Use-case diagram | Use cases | Sequence diagram |
|---|---|---|---|
| Member 1 *(write the name)* | Task Management | Create task, Delete task, Assign task | 3.1 Create task |
| Member 2 *(write the name)* | Flow and Limits | Move task, Change WIP limit | 3.2 Move task |
| Member 3 *(write the name)* | History and Overview | View board, Undo action, Redo action | 3.3 Undo action |

> **About the diagrams.** They are written in Mermaid's `usecase-beta` (stick figures and ovals). It is still *beta*: it renders on [mermaid.live](https://mermaid.live) and in recent Mermaid versions. If GitHub or VS Code shows a syntax error, paste the source in mermaid.live, export it as SVG into `docs/`, and show that image here, keeping the source under it.

---

## 1. Member 1 Fatou: Task Management

**Area:** putting tasks on the board and deciding who works on them.

```mermaid
usecase-beta
direction LR
actor ProjectManager
actor TeamMember
systemBoundary "Kanban Board: Task Management"
  Create("Create task")
  Delete("Delete task")
  Assign("Assign task")
end
ProjectManager --- Create
ProjectManager --- Delete
ProjectManager --- Assign
TeamMember --- Create
```

### Use-case description: Create task

| | |
|---|---|
| **Primary actor** | Team Member (the Project Manager can do it too) |
| **Preconditions** | The board exists |
| **Main success scenario** | 1. The actor chooses a kind of task (Feature, Bug or Chore) and types a title. 2. The system builds a task of that kind, with a new code (`T8`). 3. The system checks the title: it is not empty and no other task has it (R5). 4. The system puts the task in To Do and records the action so it can be undone. 5. The system shows "Created Bug T8: …" and the new board |
| **Extensions** | **2a.** Unknown kind of task: the system says so. The use case ends. **3a.** The title is empty, or another task already has it: the system shows the reason. The use case ends. **4a.** To Do is full (its WIP limit, R1): the system shows the reason. The use case ends |
| **Postconditions** | The task is in To Do with no assignee, and *Undo action* can remove it |

---

## 2. Member 2 Ndeye Mareme: Flow and Limits

**Area:** the flow of the work across the columns, and the limits that keep it healthy.

```mermaid
usecase-beta
direction LR
actor ProjectManager
actor TeamMember
systemBoundary "Kanban Board: Flow and Limits"
  Move("Move task")
  Limit("Change WIP limit")
end
TeamMember --- Move
ProjectManager --- Move
ProjectManager --- Limit
```

### Use-case description: Move task

| | |
|---|---|
| **Primary actor** | Team Member (the Project Manager can do it too) |
| **Preconditions** | The task is on the board |
| **Main success scenario** | 1. The actor chooses the target column in the "Move to…" menu of a task. 2. The system finds the task and the column it is in. 3. The system checks that the workflow of this kind of task allows the move (R3). 4. The system checks that the target column is not full (R1) and that the task has an assignee when the column needs one (R4). 5. The system moves the task, records the action so it can be undone, and shows the new board |
| **Extensions** | **2a.** Unknown task: the system says so. The use case ends. **3a.** The workflow forbids the move (for example a Feature going from In Progress straight to Done): the system shows the reason. The use case ends. **4a.** The target column is full, or the task has no assignee: the system shows the reason. The use case ends |
| **Postconditions** | The task is in the target column, and *Undo action* can put it back where it was |

---

## 3. Member 3 Soumayah: History and Overview

**Area:** seeing the whole board and going back in time.

```mermaid
usecase-beta
direction LR
actor ProjectManager
actor TeamMember
systemBoundary "Kanban Board: History and Overview"
  View("View board")
  Undo("Undo action")
  Redo("Redo action")
end
TeamMember --- View
TeamMember --- Undo
TeamMember --- Redo
ProjectManager --- View
ProjectManager --- Undo
ProjectManager --- Redo
```

### Use-case description: Undo action

| | |
|---|---|
| **Primary actor** | Team Member (the Project Manager can do it too) |
| **Preconditions** | None (the button is greyed out when there is nothing to undo, but the system also checks) |
| **Main success scenario** | 1. The actor clicks "Undo". 2. The system takes the last recorded action (create, delete, assign, move or change of a limit). 3. The system reverses it: the task goes back to its old column and its old place, or the old assignee or the old limit comes back. 4. The system keeps the action so it can be redone, and shows "Undone: …" and the new board |
| **Extensions** | **2a.** There is no recorded action: the system says "Nothing to undo" (R6). The use case ends. **3a.** The action cannot be reversed: the system shows the reason and keeps the action in the history. The use case ends |
| **Postconditions** | The board is as it was before the action, and *Redo action* can do it again |

---

## Choices worth explaining at the presentation

- **Why these three areas.** Each one is a separate part of the work: what is on the board (tasks), how it moves (flow and limits), and how we see it and go back (history and overview). No use case is in two diagrams.
- **Why two actors.** The Project Manager owns the limits, task assignment, and the clean-up (*Change WIP limit*, *Assign task*, *Delete task*). The Team Member does the daily work. Both can create, move, view, undo and redo.
- **Undo and Redo are use cases of their own.** They are goals of the user ("I made a mistake"), not buttons. Every action of the other two areas can be undone, which is why the five kinds of action are `Command` objects.
- **Not in the diagrams:** "Sign in", "Sign up", "Switch actor", "Filter my tasks", "Open the board", "Click Create", "Select a column". These are UI authentication/view steps or controls, not business use cases of the board.
